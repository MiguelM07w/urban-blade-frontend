import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { AppText, Button, EmptyState, Icon, Screen, SkeletonList, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import {
  useAddPortfolio,
  useBarberPortfolioData,
  useMyBarberProfile,
  useRemovePortfolio,
} from '@/hooks/useBarberDashboard';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { makeBarberStyles } from '@/styles/barber.styles';

/** Pantalla dedicada para subir/quitar fotos del portafolio — separada del perfil
 * para que este no crezca sin límite conforme se agregan fotos. */
export default function BarberPortfolioScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeBarberStyles);
  const toast = useToast();

  const profile = useMyBarberProfile();
  const barberId = profile.data?._id;
  const portfolio = useBarberPortfolioData(barberId);
  const addPortfolio = useAddPortfolio(barberId);
  const removePortfolio = useRemovePortfolio(barberId);

  const [uploading, setUploading] = useState(false);

  const onAddPhoto = async () => {
    const { uri, permissionDenied } = await pickFromLibrary(false);
    if (permissionDenied) {
      toast.show({ message: 'Concede acceso a tus fotos para subir al portafolio.' });
      return;
    }
    if (!uri) return;
    setUploading(true);
    try {
      const result = await uploadImage(uri, 'portfolio');
      await addPortfolio.mutateAsync(result.url);
      toast.showSuccess('Foto agregada al portafolio.');
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const confirmRemovePhoto = (uri: string) => {
    Alert.alert('Quitar foto', '¿Eliminar esta foto de tu portafolio?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          try {
            await removePortfolio.mutateAsync(uri);
            toast.showSuccess('Foto eliminada del portafolio.');
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  const items = portfolio.data ?? [];

  return (
    <Screen scroll>
      <AppText variant="caption" muted style={{ marginBottom: theme.spacing.lg }}>
        Sube fotos de tus trabajos para que los clientes te conozcan.
      </AppText>

      {profile.isLoading || portfolio.isLoading ? (
        <SkeletonList count={3} />
      ) : (
        <>
          {items.length > 0 ? (
            <View style={[styles.portfolioGrid, { marginBottom: theme.spacing.md }]}>
              {items.map((uri, i) => (
                <View key={i} style={styles.portfolioCell}>
                  <Image source={{ uri }} style={styles.portfolioImg} contentFit="cover" />
                  <Pressable
                    style={styles.portfolioRemove}
                    hitSlop={6}
                    onPress={() => confirmRemovePhoto(uri)}
                    accessibilityRole="button"
                    accessibilityLabel="Quitar foto del portafolio"
                  >
                    <Icon name="trash" size={14} color="#fff" />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              icon="images"
              title="Sin fotos aún"
              message="Agrega fotos de tus trabajos para que los clientes te conozcan."
            />
          )}
          <Button title="Agregar foto" icon="add" variant="secondary" loading={uploading} onPress={onAddPhoto} />
        </>
      )}
      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
