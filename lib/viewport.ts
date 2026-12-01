/**
 * Keadaan area layar yang benar-benar terlihat (visual viewport).
 *
 * Di iPhone, saat keyboard muncul, tinggi area terlihat mengecil tetapi tinggi
 * jendela (innerHeight) tetap. Selisih besar berarti keyboard terbuka.
 * Saat pengguna mencubit untuk zoom, tinggi area terlihat juga mengecil, jadi
 * kondisi zoom (scale > 1) tidak boleh dianggap keyboard.
 */
export function getViewportState(
  innerHeight: number,
  visibleHeight: number,
  scale: number,
) {
  const zoomed = scale > 1.01;

  return {
    /** Tinggi area terlihat dalam px, atau null bila sedang di-zoom. */
    height: zoomed ? null : Math.round(visibleHeight),
    keyboardOpen: !zoomed && innerHeight - visibleHeight > 120,
  };
}
