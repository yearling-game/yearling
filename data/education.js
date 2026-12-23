/* University majors and graduate schools. */
Y.def('majors', {
  cs: { name: 'Computer Science', smarts: 55 }, math: { name: 'Mathematics', smarts: 60 }, stats: { name: 'Statistics', smarts: 55 }, engineering: { name: 'Engineering', smarts: 60 },
  physics: { name: 'Physics', smarts: 65 }, chemistry: { name: 'Chemistry', smarts: 55 }, biology: { name: 'Biology', smarts: 50 }, nursing: { name: 'Nursing', smarts: 45 },
  psychology: { name: 'Psychology', smarts: 40 }, sociology: { name: 'Sociology', smarts: 35 }, economics: { name: 'Economics', smarts: 50 }, finance: { name: 'Finance', smarts: 50 },
  business: { name: 'Business', smarts: 40 }, english: { name: 'English', smarts: 40 }, history: { name: 'History', smarts: 40 }, polisci: { name: 'Political Science', smarts: 45 },
  journalism: { name: 'Journalism', smarts: 40 }, art: { name: 'Fine Arts', smarts: 30 }, design: { name: 'Design', smarts: 35 }, music: { name: 'Music', smarts: 30 },
  theater: { name: 'Theater', smarts: 30 }, architecture: { name: 'Architecture', smarts: 55 }, philosophy: { name: 'Philosophy', smarts: 45 }, languages: { name: 'Languages', smarts: 40 },
  theology: { name: 'Theology', smarts: 35 }, education: { name: 'Education', smarts: 35 }, marine: { name: 'Marine Biology', smarts: 50 }
});
Y.def('gradschools', {
  law: { name: 'Law School', smarts: 65, years: 3, majors: ['polisci', 'history', 'english', 'philosophy', 'economics'] },
  med: { name: 'Medical School', smarts: 75, years: 4, majors: ['biology', 'chemistry', 'nursing', 'psychology'] },
  dental: { name: 'Dental School', smarts: 68, years: 4, majors: ['biology', 'chemistry'] },
  pharmacy: { name: 'Pharmacy School', smarts: 65, years: 4, majors: ['chemistry', 'biology'] },
  vet: { name: 'Veterinary School', smarts: 68, years: 4, majors: ['biology', 'marine'] },
  business: { name: 'Business School', smarts: 55, years: 2 },
  phd: { name: 'Graduate School (PhD)', smarts: 65, years: 5 }
});
