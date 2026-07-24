import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { AppText, Button, errorMessage, Icon, Input, StarRating, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCreateReview } from '@/hooks/useReviews';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import type { Appointment } from '@/types';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';

const barberIdOf = (a: Appointment): string | undefined =>
  typeof a.barber === 'object' && a.barber ? a.barber._id : (a.barber as string | undefined);

interface Props {
  appointment: Appointment | null;
  onClose: () => void;
  /** Se llama con el id de la cita cuando queda reseñada (para ocultar el botón). */
  onReviewed: (appointmentId: string) => void;
}

export function ReviewModal({ appointment, onClose, onReviewed }: Props) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const create = useCreateReview(appointment ? barberIdOf(appointment) : undefined);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // Reinicia el formulario cada vez que se abre para una cita distinta.
  useEffect(() => {
    setRating(5);
    setComment('');
    setPhotos([]);
  }, [appointment?._id]);

  const addPhoto = async () => {
    const { uri, permissionDenied } = await pickFromLibrary(false);
    if (permissionDenied) return toast.show({ message: 'Concede acceso a tus fotos.' });
    if (!uri) return;
    setUploading(true);
    try {
      const res = await uploadImage(uri, 'reviews');
      setPhotos((p) => [...p, res.url]);
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!appointment) return;
    if (rating < 1) return toast.show({ message: 'Elige una calificación.' });
    try {
      await create.mutateAsync({
        appointment: appointment._id,
        rating,
        ...(comment.trim() ? { comment: comment.trim() } : {}),
        ...(photos.length ? { photos } : {}),
      });
      toast.showSuccess('¡Gracias por tu reseña!');
      onReviewed(appointment._id);
      onClose();
    } catch (e) {
      toast.showError(e);
      // Si ya estaba reseñada, marca la cita para ocultar el botón.
      if (errorMessage(e).toLowerCase().includes('ya tiene')) {
        onReviewed(appointment._id);
        onClose();
      }
    }
  };

  return (
    <Modal visible={!!appointment} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <AppText variant="subtitle" style={{ marginBottom: theme.spacing.xs }}>
              Califica tu servicio
            </AppText>
            <AppText variant="caption" muted style={{ marginBottom: theme.spacing.lg }}>
              ¿Cómo estuvo tu experiencia?
            </AppText>

            <View style={{ alignItems: 'center', marginBottom: theme.spacing.lg }}>
              <StarRating value={rating} onChange={setRating} size={38} />
            </View>

            <Input
              label="Comentario (opcional)"
              placeholder="Cuéntanos cómo te fue…"
              value={comment}
              onChangeText={setComment}
              multiline
              style={{ height: 90, textAlignVertical: 'top' }}
              autoCapitalize="sentences"
            />

            {/* Fotos opcionales */}
            {photos.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
                {photos.map((uri, i) => (
                  <View key={i}>
                    <Image
                      source={{ uri }}
                      style={{ width: 72, height: 72, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }}
                      contentFit="cover"
                    />
                    <Pressable
                      onPress={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        backgroundColor: theme.colors.danger,
                        borderRadius: 10,
                        width: 20,
                        height: 20,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="close" size={12} color="#fff" />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
            <Button title="Agregar foto" icon="image" variant="secondary" size="sm" fullWidth={false} loading={uploading} onPress={addPhoto} />

            <Button title="Enviar reseña" icon="star" loading={create.isPending} onPress={submit} style={{ marginTop: theme.spacing.lg }} />
            <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
