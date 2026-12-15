export const birthdayThemes = [
  { id: "garden", label: "Garden Party" },
  { id: "lavender", label: "Lilac Ribbon" },
  { id: "candlelight", label: "Candlelight" },
  { id: "confetti", label: "Confetti Pop" },
  { id: "starlight", label: "Starry Night" },
  { id: "postcard", label: "Vintage Postcard" },
  { id: "botanical", label: "Botanical Arch" },
  { id: "storybook", label: "Storybook" },
  { id: "gazette", label: "Birthday Gazette" },
  { id: "film", label: "Film Strip" },
  { id: "beach", label: "Beach Day" },
  { id: "picnic", label: "Picnic Plaid" },
  { id: "retro", label: "Retro Rainbow" },
  { id: "gallery", label: "Gallery White" },
  { id: "snow", label: "Winter Wishes" },
];

export function themeForSpecies(species) {
  return species === "dog" ? "garden" : "lavender";
}
