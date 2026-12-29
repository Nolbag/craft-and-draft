export const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

const letters: Record<string, string> = {
  ø: "o",
  æ: "ae",
  œ: "oe",
  ł: "l",
  đ: "d",
  ð: "d",
  ß: "ss",
  ı: "i"
};

/** Lower case with accents removed, so a search for "odegaard" finds Ødegaard. */
export const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[øæœłđðßı]/g, (letter) => letters[letter]);
