-- Function to update pedido status for master users
CREATE OR REPLACE FUNCTION update_pedido_status(order_id uuid, new_status estado_pedido)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the user is master
  IF NOT EXISTS (
    SELECT 1 FROM usuarios
    WHERE usuarios.auth_user_id = auth.uid()
    AND usuarios.tipo_usuario = 'master'
  ) THEN
    RAISE EXCEPTION 'Only master users can update pedido status';
  END IF;

  -- Update the pedido
  UPDATE pedidos SET estado = new_status WHERE id = order_id;
END;
$$;

GRANT EXECUTE ON FUNCTION update_pedido_status(uuid, estado_pedido) TO authenticated;