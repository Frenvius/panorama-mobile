import { File, Paths } from 'expo-file-system';
import type { Prefs } from '~/domain/interfaces/prefs.interface';

const file = new File(Paths.document, 'prefs.json');

export const readPrefs = (): Partial<Prefs> => {
  try {
    const stored = file.exists ? JSON.parse(file.textSync()) : {};
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  } catch (error) {
    console.warn('Could not read preferences', error);
    return {};
  }
};

export const writePrefs = (prefs: Prefs) => {
  try {
    file.write(JSON.stringify(prefs));
  } catch (error) {
    console.warn('Could not save preferences', error);
  }
};
