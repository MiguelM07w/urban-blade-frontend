import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge, ListRow, type IconName } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useContactMessages } from '@/hooks/useContact';
import { usePendingTickets } from '@/hooks/usePayments';
import { asArray } from '@/lib/collection';
import type { ContactMessage } from '@/types';

const AREAS: Array<{ icon: IconName; title: string; subtitle: string; href: string }> = [
  { icon: 'person', title: 'Usuarios', subtitle: 'Bloquear, cambiar rol, eliminar', href: '/(admin)/users' },
  { icon: 'scissors', title: 'Servicios', subtitle: 'Crear y editar servicios', href: '/(admin)/services' },
  { icon: 'store', title: 'Productos', subtitle: 'Inventario de la tienda', href: '/(admin)/products' },
  { icon: 'gift', title: 'Promociones', subtitle: 'Crear y notificar promociones', href: '/(admin)/promotions' },
  { icon: 'medal', title: 'Cupones', subtitle: 'Descuentos y beneficios', href: '/(admin)/coupons' },
  { icon: 'cash', title: 'Pagos', subtitle: 'Historial y reembolsos', href: '/(admin)/payments' },
  { icon: 'store', title: 'Pedidos', subtitle: 'Compras, mostrador y entregas', href: '/(admin)/orders' },
  { icon: 'razor', title: 'Barberos', subtitle: 'Barbero del día', href: '/(admin)/barbers' },
  { icon: 'stats', title: 'Reportes', subtitle: 'Métricas y exportación', href: '/(admin)/reports' },
  { icon: 'shield', title: 'Auditoría', subtitle: 'Registro de acciones sensibles', href: '/(admin)/audit-logs' },
];

export default function ManageHub() {
  const theme = useTheme();
  const router = useRouter();
  const contact = useContactMessages();
  const unreadContact = asArray<ContactMessage>(contact.data).filter((m) => m && !m.isRead).length;
  const pending = usePendingTickets();
  const pendingCount = pending.data?.length ?? 0;

  return (
    <AdminScreen title="Gestión" subtitle="Administra tu barbería">
      <View style={{ gap: theme.spacing.sm }}>
        <ListRow
          icon="cash"
          title="Cobros pendientes"
          subtitle="Citas y atenciones de fila por cobrar"
          onPress={() => router.push('/(admin)/charges' as never)}
          right={pendingCount > 0 ? <Badge label={pendingCount > 9 ? '9+' : String(pendingCount)} tone="warning" /> : undefined}
        />
        {AREAS.map((a) => (
          <ListRow
            key={a.title}
            icon={a.icon}
            title={a.title}
            subtitle={a.subtitle}
            onPress={() => router.push(a.href as never)}
          />
        ))}
        <ListRow
          icon="mail"
          title="Mensajes de contacto"
          subtitle="Bandeja del formulario de la landing"
          onPress={() => router.push('/(admin)/contact' as never)}
          right={
            unreadContact > 0 ? (
              <Badge label={unreadContact > 9 ? '9+' : String(unreadContact)} tone="danger" />
            ) : undefined
          }
        />
      </View>
    </AdminScreen>
  );
}
