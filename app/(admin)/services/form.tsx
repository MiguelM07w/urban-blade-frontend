import React, { useEffect, useState } from 'react';
import { Alert, Switch, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, Button, Chip, ChipGroup, Input, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useService } from '@/hooks/useCatalog';
import { useCreateService, useDeleteService, useUpdateService } from '@/hooks/useAdmin';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { SERVICE_CATEGORY_LABELS, type ServiceCategory } from '@/types';

const CATEGORIES = Object.keys(SERVICE_CATEGORY_LABELS) as ServiceCategory[];

export default function AdminServiceForm() {
  const theme = useTheme();
  const toast = useToast();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;

  const existing = useService(id);
  const create = useCreateService();
  const update = useUpdateService();
  const del = useDeleteService();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [category, setCategory] = useState<ServiceCategory | undefined>();
  const [featured, setFeatured] = useState(false);
  const [image, setImage] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);

  // Prefill al editar.
  useEffect(() => {
    const s = existing.data;
    if (isEdit && s) {
      setName(s.name);
      setDescription(s.description ?? '');
      setPrice(String(s.price));
      setDuration(String(s.duration));
      setCategory(s.category);
      setFeatured(s.isMonthlyFeatured);
      setImage(s.image);
    }
  }, [isEdit, existing.data]);

  const onPickImage = async () => {
    const { uri, permissionDenied } = await pickFromLibrary(false);
    if (permissionDenied) return toast.show({ message: 'Concede acceso a tus fotos.' });
    if (!uri) return;
    setUploading(true);
    try {
      const res = await uploadImage(uri, 'services');
      setImage(res.url);
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async () => {
    const priceNum = Number(price);
    const durationNum = Number(duration);
    if (!name.trim()) return toast.show({ message: 'Ingresa el nombre.' });
    if (Number.isNaN(priceNum) || priceNum < 0) return toast.show({ message: 'Precio inválido.' });
    if (!Number.isInteger(durationNum) || durationNum < 1) return toast.show({ message: 'Duración inválida (min 1).' });
    if (!category) return toast.show({ message: 'Elige una categoría.' });

    const body = {
      name: name.trim(),
      description: description.trim() || undefined,
      price: priceNum,
      duration: durationNum,
      category,
      image: image || undefined,
      isMonthlyFeatured: featured,
    };
    try {
      if (isEdit) await update.mutateAsync({ id: id as string, body });
      else await create.mutateAsync(body);
      toast.showSuccess(isEdit ? 'Servicio actualizado.' : 'Servicio creado.');
      router.back();
    } catch (e) {
      toast.showError(e);
    }
  };

  const onDelete = () => {
    if (!isEdit) return;
    Alert.alert('Eliminar servicio', `¿Seguro que quieres eliminar "${name}"? Dejará de ofrecerse a los clientes.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await del.mutateAsync(id as string);
            toast.showSuccess('Servicio eliminado.');
            router.back();
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  return (
    <AdminScreen title={isEdit ? 'Editar servicio' : 'Nuevo servicio'} onBack={() => router.back()}>
      <Input label="Nombre" value={name} onChangeText={setName} placeholder="Corte clásico" autoCapitalize="sentences" />
      <Input label="Descripción" value={description} onChangeText={setDescription} placeholder="Opcional" multiline style={{ height: 80, textAlignVertical: 'top' }} />
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <View style={{ flex: 1 }}>
          <Input label="Precio" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0.00" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Duración (min)" value={duration} onChangeText={setDuration} keyboardType="number-pad" placeholder="30" />
        </View>
      </View>

      <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
        Categoría
      </AppText>
      <ChipGroup>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={SERVICE_CATEGORY_LABELS[c]} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ChipGroup>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: theme.spacing.lg }}>
        <AppText variant="body">Destacado del mes</AppText>
        <Switch value={featured} onValueChange={setFeatured} trackColor={{ true: theme.colors.primary, false: theme.colors.surfaceAlt }} thumbColor={theme.colors.surface} />
      </View>

      {image ? <Image source={{ uri: image }} style={{ width: '100%', height: 140, borderRadius: theme.radius.md, marginTop: theme.spacing.md }} contentFit="cover" /> : null}
      <Button title={image ? 'Cambiar imagen' : 'Subir imagen'} icon="image" variant="secondary" loading={uploading} onPress={onPickImage} style={{ marginTop: theme.spacing.md }} />

      <Button
        title={isEdit ? 'Guardar cambios' : 'Crear servicio'}
        icon="check"
        loading={create.isPending || update.isPending}
        onPress={onSubmit}
        style={{ marginTop: theme.spacing.lg }}
      />
      {isEdit ? (
        <Button
          title="Eliminar servicio"
          icon="trash"
          variant="danger"
          loading={del.isPending}
          onPress={onDelete}
          style={{ marginTop: theme.spacing.md }}
        />
      ) : null}
      <View style={{ height: theme.spacing.xxl }} />
    </AdminScreen>
  );
}
