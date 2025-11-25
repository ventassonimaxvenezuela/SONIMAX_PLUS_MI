const ConfirmOrder = ({ items = [], total = 0, onCancel, onConfirm, user }) => {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-semibold mb-4">Verificar Orden</h2>

      {items.length === 0 ? (
        <div className="text-gray-500">Tu carrito está vacío.</div>
      ) : (
        <div className="space-y-4">
          <ul className="divide-y">
            {items.map(item => (
              <li key={item.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{item.nombre}</div>
                  <div className="text-sm text-gray-500">Cantidad: {item.quantity}</div>
                </div>
                <div className="font-medium">${(item.price * item.quantity).toFixed(2)}</div>
              </li>
            ))}
          </ul>

          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-lg font-semibold">Total:</span>
            <span className="text-lg font-semibold">${total.toFixed(2)}</span>
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-md border w-full text-center"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 rounded-md bg-emerald-600 text-white w-full hover:bg-emerald-700"
            >
              Confirmar y Enviar Orden
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfirmOrder;
