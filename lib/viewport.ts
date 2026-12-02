/**
 * Keadaan area layar yang benar-benar terlihat (visual viewport).
 *
 * Di iPhone, saat keyboard muncul, tinggi area terlihat mengecil tetapi tinggi
 * jendela (innerHeight) tetap. Selisih besar berarti keyboard terbuka.
 * Saat pengguna mencubit untuk zoom, tinggi area terlihat juga mengecil, jadi
 * kondisi zoom (scale > 1) tidak boleh dianggap keyboard.
 *
 * `offsetTop` adalah seberapa jauh area terlihat bergeser ke bawah dari puncak
 * jendela. iOS kadang menggeser area terlihat saat keyboard terbuka; elemen
 * `position: fixed` (seperti dialog) ikut terdorong ke atas sebesar nilai ini.
 */
export function getViewportState(
  innerHeight: number,
  visibleHeight: number,
  scale: number,
  offsetTop = 0,
) {
  const zoomed = scale > 1.01;
  const keyboardOpen = !zoomed && innerHeight - visibleHeight > 120;

  return {
    /** Tinggi area terlihat dalam px, atau null bila sedang di-zoom. */
    height: zoomed ? null : Math.round(visibleHeight),
    keyboardOpen,
    /** Pergeseran area terlihat (px); hanya relevan saat keyboard terbuka. */
    offsetTop: keyboardOpen ? Math.max(0, Math.round(offsetTop)) : 0,
  };
}
