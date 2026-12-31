/* Testserver: gleiche Räume, aber eine gespielte KI, damit kein Cloudflare-Konto nötig ist */
import haupt, { Raum } from '../server/raum.js';
export class TestRaum extends Raum {
  constructor(ctx, env) {
    super(ctx, {
      ...env,
      AI: {
        run: async (_, { messages }) => {
          const s = messages[0].content;
          if (s.includes('kaputt')) throw new Error('Tagesmenge');
          return { response: s.includes('boese') ? 'unsafe\nS10' : 'safe' };
        },
      },
    });
  }
}
export default haupt;
