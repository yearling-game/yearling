/* Events the engine starts on its own. Events marked manual never fire at random. */
Y.def('events', {
  sys_after_high: { manual: true, title: 'What now?', icon: '🎓', tag: 'school', text: 'I finished high school. Everyone keeps asking what I am doing with my life.',
    choices: [{ t: 'Apply to university', go: 'uni', log: 'I decided to apply to university.' }, { t: 'Go to community college', do: 'college', log: 'I signed up for community college.' }, { t: 'Look for a job', go: 'jobs', log: 'I started looking for work.' }, { t: 'Join the military', do: 'enlist:army', say: 'I enlisted in the army. My hair did not survive the first day.' }, { t: 'Take a gap year', do: 'gap happy+8', say: 'I am taking a year to find myself. I will check the couch first.' }] },
  sys_trial: { manual: true, anywhere: true, title: 'Court date', icon: '⚖️', tag: 'crime', text: 'My trial is coming up. I need someone to defend me.',
    choices: [{ t: 'Use the public defender', do: 'trial:0', say: '{v:result}' }, { t: 'Hire a decent lawyer ($15,000)', do: 'trial:1', say: '{v:result}' }, { t: 'Hire a top law firm ($120,000)', if: 'money>=120000', do: 'trial:2', say: '{v:result}' }] }
});
