export const featuredSubjects = [
  'Fantasy',
  'Science Fiction',
  'Mystery',
  'Romance',
  'History',
  'Biography',
  'Children',
  'Poetry',
  'Horror',
  'Philosophy',
  'Business',
  'Cooking',
]

export const featuredAuthors = [
  { name: 'Agatha Christie', key: 'OL27695A', note: 'Mystery fiction and detective stories' },
  { name: 'Jane Austen', key: 'OL21594A', note: 'Classic novels of society and character' },
  { name: 'Ursula K. Le Guin', key: 'OL262902A', note: 'Science fiction, fantasy, and essays' },
  { name: 'James Baldwin', key: 'OL26813A', note: 'Novels, criticism, and civil-rights writing' },
]

export const featuredSeries = [
  { name: 'Harry Potter', query: 'Harry Potter series', note: 'Fantasy series reading order and editions' },
  { name: 'The Lord of the Rings', query: 'The Lord of the Rings series', note: 'Epic fantasy volumes and related works' },
  { name: 'Dune', query: 'Dune series', note: 'Science-fiction saga books and continuations' },
]

export const publisherNames = ['Penguin Books', 'Random House', 'HarperCollins', 'Oxford University Press']

export const faqs = [
  {
    question: 'Where does BookAtlas get its book data?',
    answer: 'BookAtlas uses the public Open Library API for bibliographic records, author profiles, subjects, publishers, and cover images. Records can vary by edition because they are community-maintained.',
  },
  {
    question: 'Why do some books have missing covers or metadata?',
    answer: 'Open Library contains many historical and regional editions. Some records are incomplete, so BookAtlas explains what is available and links readers to related works instead of hiding incomplete entries.',
  },
  {
    question: 'Can I use BookAtlas to choose my next book?',
    answer: 'Yes. Start with a subject or author, compare publication years, publishers, and descriptions, then follow internal links to related books and adjacent categories.',
  },
]
