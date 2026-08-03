import mockColleges from '../data/colleges.json';
import generatedColleges from '../data/generated-colleges.json';
import majors from '../data/majors.json';

export const colleges = generatedColleges.length ? generatedColleges : mockColleges;
export const isGeneratedCatalog = generatedColleges.length > 0;
export { mockColleges, majors };

export const findCollege = (id) => colleges.find((college) => String(college.id) === String(id));
export const findMajor = (slug) => majors.find((major) => major.slug === slug);
export const collegesForMajor = (slug) => colleges.filter((college) => college.majors?.includes(slug));
export const collegesForState = (state) => colleges.filter((college) => college.state === String(state).toUpperCase());
