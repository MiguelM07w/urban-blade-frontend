import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Icon,
  Input,
  Pagination,
  Select,
  Skeleton,
  type IconName,
  type SelectOption,
} from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useAuditLogs } from '@/hooks/useAdmin';
import { formatShortDate } from '@/lib/format';
import { AUDIT_ACTION_LABELS, type AuditAction, type AuditLog } from '@/types';

const LIMIT = 20;

const ACTION_OPTIONS: SelectOption[] = [
  { label: 'Todas las acciones', value: '' },
  ...(Object.keys(AUDIT_ACTION_LABELS) as AuditAction[]).map((a) => ({
    label: AUDIT_ACTION_LABELS[a],
    value: a,
  })),
];

const AUDIT_ACTION_ICON: Record<AuditAction, IconName> = {
  login_success: 'login',
  login_failed: 'warning',
  password_reset: 'lock',
  user_created: 'person',
  user_role_changed: 'personOutline',
  user_blocked: 'ban',
  user_unblocked: 'checkCircle',
  user_deleted: 'trash',
  appointment_cancelled: 'closeCircle',
  appointment_status_changed: 'calendar',
  service_updated: 'scissors',
  promotion_created: 'gift',
  coupon_created: 'medal',
  trust_score_restored: 'shield',
};

function formatLogDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatShortDate(iso)} · ${hh}:${mm}`;
}

export default function AuditLogsScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [action, setAction] = useState<AuditAction | ''>('');
  const [actorInput, setActorInput] = useState('');
  const [actor, setActor] = useState(''); // aplicado (tras tocar "Buscar")
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading } = useAuditLogs({
    page,
    limit: LIMIT,
    ...(action ? { action } : {}),
    ...(actor ? { actor } : {}),
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;

  const onChangeAction = (v: string) => {
    setAction(v as AuditAction | '');
    setPage(1);
  };

  const onSearchActor = () => {
    setActor(actorInput.trim());
    setPage(1);
  };

  const clearActor = () => {
    setActor('');
    setActorInput('');
    setPage(1);
  };

  return (
    <AdminScreen title="Auditoría" subtitle="Registro de acciones sensibles" onBack={() => router.back()}>
      <Select
        label="Acción"
        placeholder="Todas las acciones"
        value={action}
        options={ACTION_OPTIONS}
        onChange={onChangeAction}
        leftIcon="filter"
      />

      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Input
            label="Actor (userId)"
            placeholder="ID del usuario"
            value={actorInput}
            onChangeText={setActorInput}
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={onSearchActor}
            returnKeyType="search"
          />
        </View>
        <Button
          title="Buscar"
          icon="filter"
          fullWidth={false}
          onPress={onSearchActor}
          style={{ marginTop: 22 }}
        />
      </View>

      {actor ? (
        <Chip
          label={`Actor: ${actor}`}
          icon="close"
          selected
          onPress={clearActor}
          style={{ marginBottom: theme.spacing.md, alignSelf: 'flex-start' }}
        />
      ) : null}

      {isLoading ? (
        <Skeleton height={80} radius={theme.radius.lg} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon="shield"
          title="Sin registros"
          message="No hay acciones que coincidan con estos filtros."
        />
      ) : (
        <>
          {data.items.map((log) => (
            <AuditLogRow
              key={log._id}
              log={log}
              expanded={expandedId === log._id}
              onToggle={() => setExpandedId((id) => (id === log._id ? null : log._id))}
            />
          ))}
          <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={data.total} pageSize={LIMIT} maxVisible={6} />
        </>
      )}
    </AdminScreen>
  );
}

function AuditLogRow({
  log,
  expanded,
  onToggle,
}: {
  log: AuditLog;
  expanded: boolean;
  onToggle: () => void;
}) {
  const theme = useTheme();
  const isFailure = log.outcome === 'failure';

  return (
    <Card
      onPress={onToggle}
      style={{
        marginBottom: theme.spacing.md,
        borderColor: isFailure ? theme.colors.danger : theme.colors.border,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: isFailure ? 'rgba(229,72,77,0.14)' : theme.colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon
            name={AUDIT_ACTION_ICON[log.action] ?? 'shield'}
            size={19}
            color={isFailure ? theme.colors.danger : theme.colors.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: theme.spacing.sm }}>
            <AppText variant="body" weight="semibold" style={{ flex: 1 }}>
              {AUDIT_ACTION_LABELS[log.action] ?? log.action}
            </AppText>
            <Badge
              label={isFailure ? 'Fallo' : 'Éxito'}
              tone={isFailure ? 'danger' : 'success'}
              icon={isFailure ? 'closeCircle' : 'checkCircle'}
            />
          </View>
          <AppText variant="caption" muted numberOfLines={1} style={{ marginTop: 2 }}>
            {log.actorEmail ?? 'Anónimo'}
          </AppText>
          <AppText variant="caption" muted>
            {formatLogDateTime(log.createdAt)}
          </AppText>

          {expanded ? (
            <View
              style={{
                marginTop: theme.spacing.sm,
                paddingTop: theme.spacing.sm,
                borderTopWidth: 1,
                borderTopColor: theme.colors.border,
                gap: 3,
              }}
            >
              {log.detail ? (
                <AppText variant="caption" muted>
                  {log.detail}
                </AppText>
              ) : null}
              <AppText variant="caption" muted>
                {log.method} {log.path}
              </AppText>
              <AppText variant="caption" muted>
                IP: {log.ip}
              </AppText>
              {log.actorRole ? (
                <AppText variant="caption" muted>
                  Rol del actor: {log.actorRole}
                </AppText>
              ) : null}
              {log.targetId ? (
                <AppText variant="caption" muted>
                  Recurso: {log.targetId}
                </AppText>
              ) : null}
              <AppText variant="caption" muted>
                Código: {log.statusCode}
              </AppText>
            </View>
          ) : null}
        </View>

        <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} color={theme.colors.textMuted} />
      </View>
    </Card>
  );
}
