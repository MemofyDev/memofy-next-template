import {DEFAULT_SETTINGS, validateSettings, type SettingsRepository, type SiteSettings} from '@/domain/settings';
import {assertValid} from '@/domain/validation';

const ID = 'site';

export function createSettingsService(repository: SettingsRepository) {
  return {
    get: async (): Promise<SiteSettings> => (await repository.findById(ID)) ?? DEFAULT_SETTINGS,
    async save(settings: SiteSettings) {
      assertValid(validateSettings(settings));
      await repository.save({...settings, id: ID});
    },
  };
}

export type SettingsService = ReturnType<typeof createSettingsService>;
