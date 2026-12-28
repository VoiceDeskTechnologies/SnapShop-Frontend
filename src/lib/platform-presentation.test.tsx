import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AnnouncementArtwork, AnnouncementStrip } from '@/components/platform-announcement-visuals';
import { defaultAnnouncementPresentation, readPlatformAppearance, type PlatformAnnouncement } from './platform-presentation';
import { platformSeasonAttributes } from './platform-season';

const announcement: PlatformAnnouncement = {
  id: 'notice', title: 'Merchant update', message: 'Ready to launch', kind: 'info', dismissible: true, starts_at: '', expires_at: null,
};

describe('platform presentation', () => {
  it('keeps published legacy notices readable and provides accessible animated text', () => {
    expect(renderToStaticMarkup(<AnnouncementStrip item={announcement}/>)).toContain('data-motion="still"');
    const moving = renderToStaticMarkup(<AnnouncementStrip item={{ ...announcement, presentation: {
      ...defaultAnnouncementPresentation, barMotion: 'bounce',
    } }}/>);
    expect(moving).toContain('platform-notice-letter');
    expect(moving).toContain('platform-strip-readable">Ready to launch');
    expect(moving).toContain('aria-label="Pause announcement motion"');
  });

  it('renders Christmas effects and custom artwork for a pop-up preset', () => {
    const html = renderToStaticMarkup(<AnnouncementArtwork item={{ ...announcement, presentation: {
      ...defaultAnnouncementPresentation, placement: 'both', popupPreset: 'holiday', effect: 'snow', imageUrl: 'https://example.com/ornament.png',
    } }}/>);
    expect(html).toContain('data-design="holiday"');
    expect(html).toContain('data-effect="snow"');
    expect(html).toContain('https://example.com/ornament.png');
  });

  it('applies Jamaican decorations and lets each effect be independently disabled', () => {
    const season = readPlatformAppearance({ preset: 'independence', motion: false });
    expect(platformSeasonAttributes(season)).toMatchObject({ 'data-platform-season': 'independence', 'data-season-ornament': 'jamaica' });
    expect(platformSeasonAttributes(season)['data-season-effects']).toBeUndefined();
    expect(platformSeasonAttributes(readPlatformAppearance({ preset: 'invalid' }))['data-platform-season']).toBeUndefined();
  });
});
