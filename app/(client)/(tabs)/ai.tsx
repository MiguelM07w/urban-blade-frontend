import React, { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { AppText, Avatar, Badge, Button, Card, Chip, ChipGroup, Icon, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useAnalyze, useShareWithBarber } from '@/hooks/useAi';
import { useAddFavorite, useCurrentUserId, useUser } from '@/hooks/useProfile';
import { useBarbers } from '@/hooks/useCatalog';
import { pickFromLibrary, takePhoto } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { detectFaceAndHair, isOnDeviceAvailable } from '@/lib/ml/faceHairModel';
import {
  FACE_TYPE_LABELS,
  FACE_TYPE_OPTIONS,
  HAIR_TYPE_LABELS,
  HAIR_TYPE_OPTIONS,
  type FaceType,
  type HairType,
  type Hairstyle,
} from '@/types';
import { makeAiStyles } from '@/styles/ai.styles';

export default function AiScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAiStyles);
  const toast = useToast();
  const router = useRouter();
  const userId = useCurrentUserId();
  const { data: user } = useUser(userId);

  const [faceType, setFaceType] = useState<FaceType | undefined>();
  const [hairType, setHairType] = useState<HairType | undefined>();
  const [selfieUri, setSelfieUri] = useState<string | undefined>();
  const [selfieUrl, setSelfieUrl] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);
  const [detecting, setDetecting] = useState(false); // corriendo el modelo on-device
  const [autoDetected, setAutoDetected] = useState(false); // rostro/cabello autodetectados
  const [results, setResults] = useState<Hairstyle[]>([]);
  const [shareFor, setShareFor] = useState<Hairstyle | null>(null);

  const analyze = useAnalyze();
  const addFavorite = useAddFavorite();

  // Prefill from the saved profile once it loads.
  useEffect(() => {
    if (user?.faceType) setFaceType((cur) => cur ?? user.faceType);
    if (user?.hairType) setHairType((cur) => cur ?? user.hairType);
  }, [user?.faceType, user?.hairType]);

  const onSelfie = async (fromCamera: boolean) => {
    const res = fromCamera ? await takePhoto(true) : await pickFromLibrary();
    if (res.permissionDenied) {
      toast.show({ message: 'Concede permiso de cámara/fotos para tu selfie.' });
      return;
    }
    if (!res.uri) return;
    setSelfieUri(res.uri);
    setAutoDetected(false);

    // Sube la selfie (opcional) para adjuntar su URL al análisis.
    setUploading(true);
    try {
      const uploaded = await uploadImage(res.uri, 'selfies');
      setSelfieUrl(uploaded.url);
    } catch {
      // La selfie es opcional — seguimos aunque falle la subida.
      setSelfieUrl(undefined);
    } finally {
      setUploading(false);
    }

    // Detección on-device: solo si hay modelo activado y development build.
    // Si no está disponible o falla, se mantiene la selección asistida.
    if (isOnDeviceAvailable()) {
      setDetecting(true);
      try {
        const detected = await detectFaceAndHair(res.uri);
        if (detected) {
          setFaceType(detected.faceType);
          setHairType(detected.hairType);
          setAutoDetected(true);
          toast.showSuccess('Detectamos tu rostro y cabello automáticamente.');
        }
      } finally {
        setDetecting(false);
      }
    }
  };

  const onAnalyze = async () => {
    if (!faceType || !hairType) {
      toast.show({ message: 'Selecciona tu tipo de rostro y cabello.' });
      return;
    }
    try {
      const res = await analyze.mutateAsync({ faceType, hairType, ...(selfieUrl ? { selfieUrl } : {}) });
      setResults(res.recommendations ?? []);
      if ((res.recommendations?.length ?? 0) === 0) {
        toast.show({ message: 'No encontramos estilos para esa combinación.' });
      }
    } catch (e) {
      toast.showError(e);
    }
  };

  const onFavorite = async (h: Hairstyle) => {
    try {
      await addFavorite.mutateAsync(h._id);
      toast.showSuccess('Guardado en favoritos.');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll>
      <AppText variant="title">Recomendador de estilo</AppText>
      <AppText variant="caption" muted style={{ marginBottom: theme.spacing.lg }}>
        Cuéntanos tu tipo de rostro y cabello para sugerirte los mejores cortes.
      </AppText>

      <View style={styles.infoBanner}>
        <AppText variant="caption" color={theme.colors.primary}>
          {detecting
            ? 'Analizando tu selfie en el dispositivo…'
            : autoDetected
              ? 'Detectamos tu rostro y cabello desde la selfie. Puedes ajustarlos si quieres.'
              : isOnDeviceAvailable()
                ? 'Toma una selfie y detectaremos tu rostro y cabello automáticamente.'
                : 'Toma una selfie (opcional) y confirma tu tipo de rostro y cabello.'}
        </AppText>
      </View>

      {/* Selfie */}
      <View style={styles.selfieWrap}>
        <View style={styles.selfieCircle}>
          {selfieUri ? (
            <Image source={{ uri: selfieUri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          ) : (
            <AppText style={{ fontSize: 40 }}>🤳</AppText>
          )}
        </View>
        <View style={styles.selfieActions}>
          <Button title="Cámara" icon="camera" size="sm" fullWidth={false} onPress={() => onSelfie(true)} loading={uploading || detecting} />
          <Button title="Galería" icon="images" size="sm" variant="secondary" fullWidth={false} onPress={() => onSelfie(false)} loading={detecting} />
        </View>
      </View>

      {/* Face type */}
      <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
        Tipo de rostro
      </AppText>
      <ChipGroup>
        {FACE_TYPE_OPTIONS.map((f) => (
          <Chip key={f} label={FACE_TYPE_LABELS[f]} selected={faceType === f} onPress={() => setFaceType(f)} />
        ))}
      </ChipGroup>

      {/* Hair type */}
      <AppText variant="label" muted style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.sm }}>
        Tipo de cabello
      </AppText>
      <ChipGroup>
        {HAIR_TYPE_OPTIONS.map((h) => (
          <Chip key={h} label={HAIR_TYPE_LABELS[h]} selected={hairType === h} onPress={() => setHairType(h)} />
        ))}
      </ChipGroup>

      <Button
        title="Ver recomendaciones"
        icon="sparkles"
        onPress={onAnalyze}
        loading={analyze.isPending}
        style={{ marginTop: theme.spacing.xl }}
      />

      {/* Results */}
      {results.length > 0 ? (
        <View style={{ marginTop: theme.spacing.xl }}>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.md }}>
            Cortes recomendados
          </AppText>
          {results.map((h) => {
            const img = h.overlayImage || h.images?.[0];
            return (
              <Card key={h._id} style={{ marginBottom: theme.spacing.lg }}>
                {img ? <Image source={{ uri: img }} style={styles.resultImage} contentFit="cover" /> : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                  <AppText variant="subtitle" style={{ flex: 1 }}>
                    {h.name}
                  </AppText>
                  {h.isTrending ? <Badge label="Tendencia" tone="primary" /> : null}
                </View>
                {h.description ? (
                  <AppText variant="caption" muted style={{ marginTop: 4 }}>
                    {h.description}
                  </AppText>
                ) : null}
                <View style={styles.resultActions}>
                  <Button title="Favorito" icon="heart" size="sm" variant="secondary" fullWidth={false} style={{ flex: 1 }} onPress={() => onFavorite(h)} />
                  <Button title="Compartir" icon="share" size="sm" fullWidth={false} style={{ flex: 1 }} onPress={() => setShareFor(h)} />
                </View>
              </Card>
            );
          })}
        </View>
      ) : null}

      <View style={{ height: theme.spacing.xxl }} />

      <ShareModal hairstyle={shareFor} onClose={() => setShareFor(null)} onOpened={(cid) => router.push(`/(client)/chat/${cid}`)} />
    </Screen>
  );
}

function ShareModal({
  hairstyle,
  onClose,
  onOpened,
}: {
  hairstyle: Hairstyle | null;
  onClose: () => void;
  onOpened: (conversationId: string) => void;
}) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAiStyles);
  const toast = useToast();
  const barbers = useBarbers();
  const share = useShareWithBarber();

  const onPick = async (barberId: string) => {
    if (!hairstyle) return;
    try {
      const res = await share.mutateAsync({ barber: barberId, hairstyle: hairstyle._id });
      onClose();
      if (res.conversationId) {
        toast.showSuccess('Estilo compartido con tu barbero.');
        onOpened(res.conversationId);
      }
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Modal visible={!!hairstyle} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.md }}>
            Elige un barbero
          </AppText>
          {barbers.data?.map((b) => (
            <Pressable key={b._id} style={styles.barberRow} onPress={() => onPick(b._id)} disabled={share.isPending}>
              <Avatar uri={b.user?.avatar} name={b.user?.name} size={44} />
              <View style={{ flex: 1 }}>
                <AppText weight="semibold">{b.user?.name}</AppText>
                <AppText variant="caption" muted numberOfLines={1}>
                  {b.specialty?.join(' · ') || 'Barbero'}
                </AppText>
              </View>
              <Icon name="chevronRight" size={18} color={theme.colors.primary} />
            </Pressable>
          ))}
          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.md }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
