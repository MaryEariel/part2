from django.shortcuts import render, get_object_or_404, redirect
from django.db import transaction, connection
from django.http import HttpResponse, Http404
from django.contrib import messages
from django.contrib.auth.decorators import login_required, user_passes_test
from .models import Isotope, CalculationOrder, CalculationItem
from django.contrib.auth import get_user_model

CustomUser = get_user_model()

def calculate_remaining_activity(isotope, initial_amount, time_elapsed):
    """Расчет остаточной активности по формуле: A = A0 * (1/2)^(t/T)"""
    half_life = isotope.half_life
    remaining_activity = initial_amount * (0.5) ** (time_elapsed / half_life)
    return remaining_activity

def get_user_calculation_data(user):
    """Получение данных о заявке пользователя"""
    if not user or not user.is_authenticated:
        return None, 0, None
    
    draft_order = CalculationOrder.objects.filter(
        client=user, 
        status=CalculationOrder.OrderStatus.DRAFT
    ).first()
    
    if draft_order:
        items_count = draft_order.calculation_items.count()
        calculation_id = draft_order.id
        return draft_order, items_count, calculation_id
    
    return None, 0, None

def isotopes_list(request):
    """Главная страница со списком изотопов - ORM"""
    search_query = request.GET.get('search', '')
    
    if search_query:
        isotopes = Isotope.objects.filter(name__icontains=search_query, is_active=True)
    else:
        isotopes = Isotope.objects.filter(is_active=True)
    
    calculation, items_count, calculation_id = get_user_calculation_data(request.user)
    
    context = {
        'isotopes': isotopes,
        'search_query': search_query,
        'has_active_order': calculation is not None,
        'isotopes_in_calculations_count': items_count,
        'current_calculation_id': calculation_id,
        'user': request.user,
    }
    return render(request, 'services.html', context)

def isotope_detail(request, isotope_id):
    """Получение страницы изотопа через RAW SQL"""
    
    query = """
        SELECT id, name, description, half_life, atomic_mass, 
               decay_type, application, image_url 
        FROM calculator_isotope 
        WHERE id = %s AND is_active = True
    """
    
    with connection.cursor() as cursor:
        cursor.execute(query, [isotope_id])
        row = cursor.fetchone()
    
    if not row:
        return render(request, 'service_detail.html', status=404)
    
    isotope = {
        'id': row[0],
        'name': row[1],
        'description': row[2], 
        'half_life': row[3],
        'atomic_mass': row[4],
        'decay_type': row[5],
        'application': row[6],
        'image_url': row[7],
    }
    
    calculation, items_count, calculation_id = get_user_calculation_data(request.user)
    
    context = {
        'isotope': isotope,
        'isotopes_in_calculations_count': items_count,
        'current_calculation_id': calculation_id,
        'user': request.user,
    }
    return render(request, 'service_detail.html', context)

@user_passes_test(lambda u: u.is_staff)
def remove_isotope(request, isotope_id):
    """Удаление изотопа (логическое) - ORM - только для модераторов"""
    if request.method != "POST":
        return redirect('isotopes_list')
    
    try:
        isotope = Isotope.objects.get(id=isotope_id)
        isotope.is_active = False
        isotope.save()
        messages.success(request, f"Изотоп {isotope.name} успешно удален")
    except Isotope.DoesNotExist:
        messages.error(request, "Изотоп не найден")
    
    return redirect('isotopes_list')

@login_required
def add_to_calculation(request, isotope_id):
    """Добавление изотопа в заявку через ORM"""
    if request.method == 'POST':
        isotope = get_object_or_404(Isotope, id=isotope_id, is_active=True)
        
        with transaction.atomic():
            calculation, created = CalculationOrder.objects.get_or_create(
                client=request.user,
                status=CalculationOrder.OrderStatus.DRAFT,
                defaults={'time_elapsed': 0}
            )
            
            calculation_item, item_created = CalculationItem.objects.get_or_create(
                calculation=calculation,
                isotope=isotope,
                defaults={'initial_amount': 1.0}
            )
            
            if not item_created:
                calculation_item.initial_amount += 1.0
                calculation_item.save()
            
            messages.success(request, f"Изотоп {isotope.name} добавлен в расчет")
        
        return redirect(request.META.get('HTTP_REFERER', 'isotopes_list'))
    
    return redirect('isotopes_list')

@login_required
def activity_calculation_detail(request, calculation_id):
    """Страница расчета активности - ORM"""
    try:
        calculation = CalculationOrder.objects.get(
            id=calculation_id, 
            client=request.user,
            status=CalculationOrder.OrderStatus.DRAFT
        )
    except CalculationOrder.DoesNotExist:
        active_calculation = CalculationOrder.objects.filter(
            client=request.user,
            status=CalculationOrder.OrderStatus.DRAFT
        ).first()
        
        if active_calculation:
            return redirect('activity_calculation_detail', calculation_id=active_calculation.id)
        else:
            raise Http404("Заявка не найдена")
    
    if request.method == 'POST':
        time_elapsed = float(request.POST.get('time_elapsed', 0))
        calculation.time_elapsed = time_elapsed
        calculation.save()
        
        total_activity = 0
        calculation_has_activity = False
        
        for item in calculation.calculation_items.all():
            initial_amount_key = f"initial_amount_{item.id}"
            new_initial_amount = float(request.POST.get(initial_amount_key, item.initial_amount))
            
            item.initial_amount = new_initial_amount
            
            if new_initial_amount > 0 and calculation.time_elapsed > 0:
                remaining_activity = calculate_remaining_activity(
                    item.isotope, 
                    item.initial_amount, 
                    calculation.time_elapsed
                )
                item.remaining_activity = remaining_activity
                total_activity += remaining_activity
                calculation_has_activity = True
            else:
                item.remaining_activity = None
            
            item.save()
        
        if not calculation_has_activity:
            total_activity = None
        
        return redirect('activity_calculation_detail', calculation_id=calculation.id)
    
    calculation_items = calculation.calculation_items.all()
    total_activity = None
    
    for item in calculation_items:
        if item.remaining_activity is not None:
            if total_activity is None:
                total_activity = 0
            total_activity += item.remaining_activity
    
    current_calculation, items_count, current_calculation_id = get_user_calculation_data(request.user)
    
    context = {
        'calculation': calculation,
        'calculation_isotopes': calculation_items,
        'total_activity': total_activity,
        'isotopes_in_calculations_count': items_count,
        'current_calculation_id': current_calculation_id,
        'user': request.user,
    }
    return render(request, 'order.html', context)

@login_required
def delete_calculation(request, calculation_id):
    """Логическое удаление заявки через SQL UPDATE - RAW SQL"""
    if request.method == 'POST':
        calculation = get_object_or_404(CalculationOrder, id=calculation_id, client=request.user)
        
        with connection.cursor() as cursor:
            cursor.execute(
                "UPDATE calculator_calculationorder SET status = 'DELETED' WHERE id = %s AND client_id = %s",
                [calculation_id, request.user.id]
            )
        
        messages.success(request, "Заявка успешно удалена")
        return redirect('isotopes_list')
    
    return redirect('activity_calculation_detail', calculation_id=calculation_id)

def test_view(request):
    return HttpResponse("Test page is working!")