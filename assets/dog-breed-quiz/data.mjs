export const questions = [
  {
    title: 'How much daily activity can you reliably offer?',
    note: 'Think of a normal weekday, including walks and active play.',
    options: ['Short walks and play breaks', 'A solid daily walk plus play', 'Long outings or regular dog sports'],
  },
  {
    title: 'How quiet does your home need to be?',
    options: ['Very quiet, with close neighbors or thin walls', 'Some alert barking is fine', 'Barking is less of a concern'],
  },
  {
    title: 'How long would your dog be home alone?',
    note: 'Count the longest stretch on a typical weekday.',
    options: ['Under 4 hours', '4 to under 8 hours, with a break arranged', '4 to under 8 hours, without a break', '8 or more hours, without a break'],
  },
  {
    title: 'What adult size can your home accommodate?',
    note: 'Use your housing limit if there is one.',
    options: ['Up to 25 lb', 'Up to 55 lb', 'Any size is okay'],
  },
  {
    title: 'How much coat care are you up for?',
    options: ['Basic brushing at home', 'Regular brushing and occasional appointments', 'Frequent brushing and routine coat trims'],
  },
  {
    title: 'How much shedding can you live with?',
    options: ['I’d prefer very little', 'Some hair around the house is fine', 'A lot of shedding is okay'],
  },
  {
    title: 'How much training experience do you have?',
    options: ['This would be my first dog', 'I’ve trained a dog before', 'I enjoy working with high-drive dogs'],
  },
  {
    title: 'Who would your new dog live with?',
    options: ['Adults or older kids', 'Young children', 'Cats or small pets', 'Young children and cats or small pets'],
  },
];

// Ratings are PawSmartMate's practical categories, based on breed profiles.
// Keep IDs stable for shared results. Sizes use the upper end of typical adult weight.
const entry = (id, name, slug, profile, notes) => {
  const [activity, noise, size, grooming, shedding, training, ...household] = profile;
  return { id, name, slug, activity, noise, size, grooming, shedding, training, household, notes };
};

export const breeds = [
  entry(0, 'Havanese', 'havanese', [0, 1, 0, 2, 0, 0, 'children'], 'A small companion that enjoys daily walks and being near people. The soft coat needs regular combing and attention to mats.'),
  entry(1, 'Bichon Frise', 'bichon-frise', [0, 0, 0, 2, 0, 0, 'children'], 'A playful small companion that tends to shed little. Expect a regular grooming routine and ask about the dog’s house-training history.'),
  entry(2, 'Miniature Poodle', 'poodle-miniature', [1, 1, 0, 2, 0, 0, 'children'], 'An active, trainable small dog. The curly coat sheds little and takes regular brushing and clipping.'),
  entry(3, 'Papillon', 'papillon', [1, 1, 0, 1, 1, 0, 'children'], 'A lively little dog that enjoys games and learning. Its small frame calls for gentle handling, especially around young children.'),
  entry(4, 'Miniature Schnauzer', 'miniature-schnauzer', [1, 2, 0, 2, 0, 0], 'A sturdy small dog that enjoys brisk walks. The coat needs clipping or stripping, and alert barking is worth asking about.'),
  entry(5, 'Whippet', 'whippet', [1, 0, 1, 0, 1, 0, 'pets'], 'Often quiet indoors with a short, easy-care coat. Plan for daily activity and ask how the individual dog behaves around cats or other small animals.'),
  entry(6, 'English Cocker Spaniel', 'english-cocker-spaniel', [1, 1, 1, 1, 1, 0], 'An outdoorsy, compact sporting dog. Longer feathering takes regular brushing, especially after walks in brush or mud.'),
  entry(7, 'Beagle', 'beagle', [1, 2, 1, 0, 1, 1, 'pets'], 'A scent hound that enjoys sniffing and activity. Ask about baying, and plan for secure, leashed walks.'),
  entry(8, 'Golden Retriever', 'golden-retriever', [2, 1, 2, 1, 2, 0], 'A sociable sporting dog that benefits from regular exercise and training. The coat sheds, with heavier periods during the year.'),
  entry(9, 'Labrador Retriever', 'labrador-retriever', [2, 1, 2, 0, 2, 0], 'An energetic retriever that often enjoys games and learning. A short coat still sheds, and a bouncy young dog can be a lot to manage in a small space.'),
  entry(10, 'Standard Poodle', 'poodle-standard', [2, 1, 2, 2, 0, 0], 'An athletic retriever with a low-shedding coat. Plan for regular clipping as well as exercise and training.'),
  entry(11, 'Border Collie', 'border-collie', [2, 1, 1, 1, 1, 2, 'children', 'pets'], 'A work-focused herding dog that needs regular mental and physical work. Ask how the individual responds to fast-moving children or animals.'),
  entry(12, 'Portuguese Water Dog', 'portuguese-water-dog', [2, 1, 2, 2, 0, 1], 'An active dog that benefits from structured training and exercise. The curly or wavy coat takes regular maintenance.'),
  entry(13, 'Greyhound', 'greyhound', [1, 0, 2, 0, 1, 0, 'pets'], 'A large sighthound with a short coat. Ask about the dog’s day-to-day activity and whether the rescue has observed it around cats or small pets.'),
  entry(14, 'Australian Shepherd', 'australian-shepherd', [2, 2, 2, 1, 2, 2, 'children', 'pets'], 'An energetic herding dog suited to people who enjoy regular training and giving a dog jobs to do. Ask about barking and chasing movement.'),
];
