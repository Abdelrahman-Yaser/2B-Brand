import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { PackagePlus, ShoppingCart, History, Edit2, Trash2, X, Users } from 'lucide-react';
import api from '../../axios/api';
import toast from 'react-hot-toast';
import AdminGuard from '../../components/admin/AdminGuard';

const input = (props: any) => React.createElement('input', props);
const textarea = (props: any) => React.createElement('textarea', props);
const button = (props: any, children: React.ReactNode) => React.createElement('button', props, children);

export default function SuppliersPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [itemForm, setItemForm] = useState({ name: '', totalQuantity: '', factoryPrice: '', additionalExpenses: '', colors: '' });
  const [saleForm, setSaleForm] = useState({ quantitySold: '', sellingPrice: '', buyerName: '', buyerPhone: '', notes: '' });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inventory');
      setItems(res.data);
    } catch (err) {
      toast.error('حدث خطأ أثناء جلب المخزون');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...itemForm,
        totalQuantity: Number(itemForm.totalQuantity),
        factoryPrice: Number(itemForm.factoryPrice),
        additionalExpenses: Number(itemForm.additionalExpenses || 0),
        colors: itemForm.colors ? itemForm.colors.split(',').map(c => c.trim()).filter(Boolean) : [],
      };

      if (selectedItem) {
        await api.patch(`/inventory/item/${selectedItem.id}`, payload);
        toast.success('تم التعديل بنجاح');
      } else {
        await api.post('/inventory/item', payload);
        toast.success('تمت إضافة المنتج للمخزون');
      }
      setShowItemModal(false);
      fetchItems();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const handleSell = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/inventory/sell', {
        itemId: selectedItem.id,
        quantitySold: Number(saleForm.quantitySold),
        sellingPrice: Number(saleForm.sellingPrice),
        buyerName: saleForm.buyerName,
        buyerPhone: saleForm.buyerPhone,
        notes: saleForm.notes,
      });
      toast.success('تم تسجيل البيع وخصم الكمية');
      setShowSellModal(false);
      fetchItems();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'تأكد من أن الكمية المتاحة تكفي');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟ سيتم حذف جميع مبيعاته أيضاً!')) return;
    try {
      await api.delete(`/inventory/item/${id}`);
      toast.success('تم الحذف بنجاح');
      fetchItems();
    } catch (err) {
      toast.error('حدث خطأ أثناء الحذف');
    }
  };

  const renderItemRows = () => {
    if (loading) {
      return React.createElement(
        'tr',
        null,
        React.createElement('td', { colSpan: 5, className: 'py-10 text-center text-beige-500' }, 'جاري التحميل...')
      );
    }

    if (items.length === 0) {
      return React.createElement(
        'tr',
        null,
        React.createElement('td', { colSpan: 5, className: 'py-10 text-center text-beige-500' }, 'لا يوجد مخزون مسجل حالياً.')
      );
    }

    return items.map((item) => {
      const soldQty = item.soldQuantity || 0;
      const remaining = item.totalQuantity - soldQty;
      const totalCost = Number(item.factoryPrice || 0) + Number(item.additionalExpenses || 0);

      return React.createElement(
        'tr',
        { key: item.id, className: 'hover:bg-cream-50/50 transition-colors' },
        React.createElement('td', { className: 'py-4 px-5 font-bold text-dark-800' }, item.name),
        React.createElement(
          'td',
          { className: 'py-4 px-5' },
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('span', { className: 'font-bold text-dark-800' }, `${totalCost.toLocaleString()} ج.م`),
            React.createElement('span', { className: 'text-[10px] text-beige-500' }, `سعر المصنع: ${Number(item.factoryPrice || 0)} | مصاريف: ${Number(item.additionalExpenses || 0)}`)
          )
        ),
        React.createElement('td', { className: 'py-4 px-5 text-center font-medium text-dark-700' }, item.totalQuantity),
        React.createElement(
          'td',
          { className: 'py-4 px-5 text-center' },
          React.createElement(
            'span',
            {
              className: `px-3 py-1 rounded-full text-xs font-bold ${remaining <= 0 ? 'bg-red-100 text-red-700' : remaining < 10 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`,
            },
            `${remaining} قطعة`
          )
        ),
        React.createElement(
          'td',
          { className: 'py-4 px-5' },
          React.createElement(
            'div',
            { className: 'flex items-center gap-2' },
            button(
              {
                onClick: () => {
                  setSelectedItem(item);
                  setSaleForm({ quantitySold: '', sellingPrice: '', buyerName: '', buyerPhone: '', notes: '' });
                  setShowSellModal(true);
                },
                className: 'px-3 py-1.5 bg-gold-500 text-white rounded text-xs font-bold hover:bg-gold-600 flex items-center gap-1',
                disabled: remaining <= 0,
              },
              React.createElement(ShoppingCart, { size: 14 }, 'بيع')
            ),
            button(
              {
                onClick: () => {
                  setSelectedItem(item);
                  setShowHistoryModal(true);
                },
                className: 'px-3 py-1.5 border border-cream-300 text-dark-600 rounded text-xs hover:bg-cream-100 flex items-center gap-1',
              },
              React.createElement(History, { size: 14 }, 'المبيعات')
            ),
            button(
              {
                onClick: () => {
                  setSelectedItem(item);
                  setItemForm({
                    name: item.name,
                    totalQuantity: item.totalQuantity,
                    factoryPrice: item.factoryPrice,
                    additionalExpenses: item.additionalExpenses,
                    colors: item.colors ? item.colors.join(', ') : '',
                  });
                  setShowItemModal(true);
                },
                className: 'p-1.5 text-beige-500 hover:text-blue-600 transition-colors',
              },
              React.createElement(Edit2, { size: 16 })
            ),
            button(
              {
                onClick: () => handleDelete(item.id),
                className: 'p-1.5 text-beige-500 hover:text-red-600 transition-colors',
              },
              React.createElement(Trash2, { size: 16 })
            )
          )
        )
      );
    });
  };

  return React.createElement(
    AdminGuard,
    null,
    React.createElement(
      React.Fragment,
      null,
      React.createElement(
        Head,
        null,
        React.createElement('title', null, 'المخزون والموردين | 2B Admin')
      ),
      React.createElement(
        'main',
        { className: 'min-h-screen bg-cream-50 pt-28 pb-16' },
        React.createElement(
          'div',
          { className: 'max-w-7xl mx-auto px-6' },
          React.createElement(
            'div',
            { className: 'flex flex-wrap items-end justify-between gap-4 mb-8' },
            React.createElement(
              'div',
              null,
              React.createElement('p', { className: 'text-gold-500 text-xs tracking-[0.4em] uppercase mb-2' }, 'Inventory & Suppliers'),
              React.createElement('h1', { className: 'font-display text-3xl text-dark-800' }, 'إدارة المخزون والموردين')
            ),
            button(
              {
                onClick: () => {
                  setSelectedItem(null);
                  setItemForm({ name: '', totalQuantity: '', factoryPrice: '', additionalExpenses: '', colors: '' });
                  setShowItemModal(true);
                },
                className: 'bg-dark-900 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 text-sm font-bold hover:bg-black transition-colors',
              },
              React.createElement(PackagePlus, { size: 18 }),
              ' منتج / مخزون جديد'
            )
          ),
          React.createElement(
            'div',
            { className: 'bg-white border border-cream-200 rounded-xl shadow-sm overflow-hidden overflow-x-auto' },
            React.createElement(
              'table',
              { className: 'w-full text-sm text-right' },
              React.createElement(
                'thead',
                { className: 'bg-cream-100/50 border-b border-cream-200 text-dark-600 font-medium' },
                React.createElement('tr', null,
                  React.createElement('th', { className: 'py-4 px-5' }, 'المنتج'),
                  React.createElement('th', { className: 'py-4 px-5' }, 'التكلفة (للقطعة)'),
                  React.createElement('th', { className: 'py-4 px-5 text-center' }, 'الكمية الكلية'),
                  React.createElement('th', { className: 'py-4 px-5 text-center' }, 'المتبقي'),
                  React.createElement('th', { className: 'py-4 px-5' }, 'إجراءات')
                )
              ),
              React.createElement('tbody', { className: 'divide-y divide-cream-100' }, renderItemRows())
            )
          )
        ),
        showItemModal && React.createElement(
          'div',
          { className: 'fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm' },
          React.createElement(
            'div',
            { className: 'bg-white w-full max-w-lg rounded-xl p-6 shadow-xl' },
            React.createElement(
              'div',
              { className: 'flex justify-between items-center mb-6' },
              React.createElement('h3', { className: 'text-xl font-bold text-dark-800' }, selectedItem ? 'تعديل بيانات المخزون' : 'إضافة مخزون جديد'),
              button({ onClick: () => setShowItemModal(false) }, React.createElement(X, { className: 'text-beige-400 hover:text-dark-800' }))
            ),
            React.createElement(
              'form',
              { onSubmit: handleSaveItem, className: 'space-y-4' },
              React.createElement('div', null,
                React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'اسم المنتج'),
                input({ required: true, value: itemForm.name, onChange: (e: any) => setItemForm({ ...itemForm, name: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm', placeholder: 'مثال: تيشرت أوفر سايز أسود' })
              ),
              React.createElement(
                'div',
                { className: 'grid grid-cols-2 gap-4' },
                React.createElement('div', null,
                  React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'الكمية الكلية'),
                  input({ type: 'number', required: true, value: itemForm.totalQuantity, onChange: (e: any) => setItemForm({ ...itemForm, totalQuantity: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm' })
                ),
                React.createElement('div', null,
                  React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'سعر المصنع (للقطعة)'),
                  input({ type: 'number', required: true, value: itemForm.factoryPrice, onChange: (e: any) => setItemForm({ ...itemForm, factoryPrice: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm' })
                )
              ),
              React.createElement('div', null,
                React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'مصاريف إضافية (شحن/عمالة للقطعة)'),
                input({ type: 'number', value: itemForm.additionalExpenses, onChange: (e: any) => setItemForm({ ...itemForm, additionalExpenses: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm' })
              ),
              React.createElement('div', null,
                React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'الألوان (مفصولة بفاصلة)'),
                input({ value: itemForm.colors, onChange: (e: any) => setItemForm({ ...itemForm, colors: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm', placeholder: 'أسود, أبيض' })
              ),
              button({ type: 'submit', className: 'w-full bg-dark-900 text-white py-3 rounded-lg font-bold hover:bg-black mt-2' }, 'حفظ المخزون')
            )
          )
        ),
        showSellModal && React.createElement(
          'div',
          { className: 'fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm' },
          React.createElement(
            'div',
            { className: 'bg-white w-full max-w-lg rounded-xl p-6 shadow-xl' },
            React.createElement(
              'div',
              { className: 'flex justify-between items-center mb-4' },
              React.createElement('h3', { className: 'text-xl font-bold text-dark-800' }, 'تسجيل عملية بيع'),
              button({ onClick: () => setShowSellModal(false) }, React.createElement(X, { className: 'text-beige-400 hover:text-dark-800' }))
            ),
            React.createElement('p', { className: 'text-sm text-gold-600 mb-6 bg-amber-50 p-3 rounded-lg font-medium' }, 'بيع من: ', selectedItem?.name, React.createElement('br', null), ' المتاح للبيع: ', (selectedItem?.totalQuantity || 0) - (selectedItem?.soldQuantity || 0), ' قطعة'),
            React.createElement(
              'form',
              { onSubmit: handleSell, className: 'space-y-4' },
              React.createElement(
                'div',
                { className: 'grid grid-cols-2 gap-4' },
                React.createElement('div', null,
                  React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'الكمية المباعة'),
                  input({ type: 'number', max: (selectedItem?.totalQuantity || 0) - (selectedItem?.soldQuantity || 0), required: true, value: saleForm.quantitySold, onChange: (e: any) => setSaleForm({ ...saleForm, quantitySold: e.target.value }), className: 'w-full border border-dark-900 p-2.5 rounded-lg text-sm font-bold' })
                ),
                React.createElement('div', null,
                  React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'سعر البيع (للقطعة)'),
                  input({ type: 'number', required: true, value: saleForm.sellingPrice, onChange: (e: any) => setSaleForm({ ...saleForm, sellingPrice: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm font-bold text-green-600' })
                )
              ),
              React.createElement(
                'div',
                { className: 'grid grid-cols-2 gap-4' },
                React.createElement('div', null,
                  React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'اسم المشتري'),
                  input({ required: true, value: saleForm.buyerName, onChange: (e: any) => setSaleForm({ ...saleForm, buyerName: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm' })
                ),
                React.createElement('div', null,
                  React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'رقم التليفون'),
                  input({ required: true, value: saleForm.buyerPhone, onChange: (e: any) => setSaleForm({ ...saleForm, buyerPhone: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm' })
                )
              ),
              React.createElement('div', null,
                React.createElement('label', { className: 'text-xs font-bold text-dark-600 mb-1 block' }, 'ملاحظات البيع (اختياري)'),
                textarea({ value: saleForm.notes, onChange: (e: any) => setSaleForm({ ...saleForm, notes: e.target.value }), className: 'w-full border p-2.5 rounded-lg text-sm resize-none', rows: 2 })
              ),
              button({ type: 'submit', className: 'w-full bg-gold-500 text-white py-3 rounded-lg font-bold hover:bg-gold-600 mt-2' }, 'تأكيد البيع وخصم الكمية')
            )
          )
        ),
        showHistoryModal && React.createElement(
          'div',
          { className: 'fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm' },
          React.createElement(
            'div',
            { className: 'bg-white w-full max-w-2xl rounded-xl p-6 shadow-xl max-h-[85vh] flex flex-col' },
            React.createElement(
              'div',
              { className: 'flex justify-between items-center mb-6' },
              React.createElement(
                'div',
                null,
                React.createElement('h3', { className: 'text-xl font-bold text-dark-800' }, 'سجل مبيعات المنتج'),
                React.createElement('p', { className: 'text-sm text-beige-500' }, selectedItem?.name)
              ),
              button({ onClick: () => setShowHistoryModal(false) }, React.createElement(X, { className: 'text-beige-400 hover:text-dark-800' }))
            ),
            React.createElement(
              'div',
              { className: 'overflow-y-auto flex-1 pr-2' },
              selectedItem?.sales?.length === 0
                ? React.createElement('div', { className: 'text-center py-10 text-beige-400' }, 'لم يتم بيع أي كمية من هذا المنتج بعد.')
                : React.createElement(
                    'div',
                    { className: 'space-y-3' },
                    selectedItem?.sales?.map((sale: any) =>
                      React.createElement(
                        'div',
                        { key: sale.id, className: 'border border-cream-200 rounded-lg p-4 bg-cream-50' },
                        React.createElement(
                          'div',
                          { className: 'flex justify-between items-start mb-2' },
                          React.createElement(
                            'div',
                            { className: 'flex items-center gap-2' },
                            React.createElement(Users, { size: 16, className: 'text-gold-500' }),
                            React.createElement('span', { className: 'font-bold text-dark-800' }, sale.buyerName),
                            React.createElement('span', { className: 'text-xs text-beige-500 bg-white px-2 py-0.5 rounded border' }, sale.buyerPhone)
                          ),
                          React.createElement('span', { className: 'text-xs font-bold text-dark-600' }, new Date(sale.saleDate).toLocaleDateString('ar-EG'))
                        ),
                        React.createElement(
                          'div',
                          { className: 'flex gap-4 text-sm mt-3 border-t border-cream-200 pt-3' },
                          React.createElement('p', null, 'الكمية: ', React.createElement('span', { className: 'font-bold text-dark-900' }, sale.quantitySold)),
                          React.createElement('p', null, 'سعر البيع: ', React.createElement('span', { className: 'font-bold text-green-600' }, `${sale.sellingPrice} ج.م`)),
                          React.createElement('p', null, 'الإجمالي: ', React.createElement('span', { className: 'font-bold text-gold-600' }, `${(sale.quantitySold * sale.sellingPrice).toLocaleString()} ج.م`))
                        ),
                        sale.notes && React.createElement('p', { className: 'text-xs text-beige-500 mt-2 bg-white p-2 border rounded' }, 'ملاحظات: ', sale.notes)
                      )
                    )
                  )
            )
          )
        )
      )
    )
  );
}