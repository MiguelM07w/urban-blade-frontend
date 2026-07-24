import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, Button, Chip, ChipGroup, Input, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useProduct } from '@/hooks/useCatalog';
import { useCreateProduct, useDeleteProduct, useUpdateProduct } from '@/hooks/useAdmin';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { PRODUCT_CATEGORY_LABELS, PRODUCT_CATEGORY_OPTIONS, type ProductCategory } from '@/types';

export default function AdminProductForm() {
  const theme = useTheme();
  const toast = useToast();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;

  const existing = useProduct(id);
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const del = useDeleteProduct();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory | undefined>();
  const [image, setImage] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);

  // Prefill al editar.
  useEffect(() => {
    const p = existing.data;
    if (isEdit && p) {
      setName(p.name);
      setDescription(p.description ?? '');
      setPrice(String(p.price));
      setStock(typeof p.stock === 'number' ? String(p.stock) : '');
      setBrand(p.brand ?? '');
      setCategory(p.category);
      setImage(p.image);
    }
  }, [isEdit, existing.data]);

  const onPickImage = async () => {
    const { uri, permissionDenied } = await pickFromLibrary(true);
    if (permissionDenied) return toast.show({ message: 'Concede acceso a tus fotos.' });
    if (!uri) return;
    setUploading(true);
    try {
      const res = await uploadImage(uri, 'products');
      setImage(res.url);
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async () => {
    const priceNum = Number(price);
    if (!name.trim()) return toast.show({ message: 'Ingresa el nombre.' });
    if (Number.isNaN(priceNum) || priceNum < 0) return toast.show({ message: 'Precio inválido.' });
    if (!category) return toast.show({ message: 'Elige una categoría.' });
    const stockNum = stock.trim() ? Number(stock) : undefined;

    const body = {
      name: name.trim(),
      description: description.trim() || undefined,
      price: priceNum,
      stock: stockNum,
      brand: brand.trim() || undefined,
      category,
      image: image || undefined,
    };
    try {
      if (isEdit) await update.mutateAsync({ id: id as string, body });
      else await create.mutateAsync(body);
      toast.showSuccess(isEdit ? 'Producto actualizado.' : 'Producto creado.');
      router.back();
    } catch (e) {
      toast.showError(e);
    }
  };

  const onDelete = () => {
    if (!isEdit) return;
    Alert.alert('Eliminar producto', `¿Seguro que quieres eliminar "${name}"? Dejará de mostrarse en la tienda.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await del.mutateAsync(id as string);
            toast.showSuccess('Producto eliminado.');
            router.back();
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  return (
    <AdminScreen title={isEdit ? 'Editar producto' : 'Nuevo producto'} onBack={() => router.back()}>
      <Input label="Nombre" value={name} onChangeText={setName} autoCapitalize="sentences" />
      <Input label="Marca" value={brand} onChangeText={setBrand} placeholder="Opcional" autoCapitalize="words" />
      <Input label="Descripción" value={description} onChangeText={setDescription} placeholder="Opcional" multiline style={{ height: 70, textAlignVertical: 'top' }} />
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <View style={{ flex: 1 }}>
          <Input label="Precio" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0.00" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Stock" value={stock} onChangeText={setStock} keyboardType="number-pad" placeholder="Opcional" />
        </View>
      </View>

      <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
        Categoría
      </AppText>
      <ChipGroup>
        {PRODUCT_CATEGORY_OPTIONS.map((c) => (
          <Chip key={c} label={PRODUCT_CATEGORY_LABELS[c]} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ChipGroup>

      {image ? <Image source={{ uri: image }} style={{ width: '100%', height: 140, borderRadius: theme.radius.md, marginTop: theme.spacing.md }} contentFit="cover" /> : null}
      <Button title={image ? 'Cambiar imagen' : 'Subir imagen'} icon="image" variant="secondary" loading={uploading} onPress={onPickImage} style={{ marginTop: theme.spacing.md }} />

      <Button
        title={isEdit ? 'Guardar cambios' : 'Crear producto'}
        icon="check"
        loading={create.isPending || update.isPending}
        onPress={onSubmit}
        style={{ marginTop: theme.spacing.lg }}
      />
      {isEdit ? (
        <Button
          title="Eliminar producto"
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
