import type { Role } from '@/types';

// Where each role lands after authentication. Fully-qualified with route groups so
// expo-router resolves them unambiguously. Barber/admin are placeholders for now.
export function roleHome(role?: Role | null): string {
  switch (role) {
    case 'barber':
      return '/(barber)/(tabs)/agenda';
    case 'admin':
      return '/(admin)/(tabs)/dashboard';
    case 'client':
    default:
      return '/(client)/(tabs)/home';
  }
}
