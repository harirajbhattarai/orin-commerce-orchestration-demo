'use strict';

const routes = {
  'Product copy draft': ['Planner selected the content worker', 'Content worker prepared fictional copy for Example Store'],
  'SEO brief': ['Planner selected the SEO worker', 'SEO worker prepared a brief for a fictional homeware category'],
  'Catalogue quality check': ['Planner selected the catalogue worker', 'Catalogue worker flagged a missing sample product attribute'],
};
const modes = ['Dry run', 'External write request'];
const jobs = [
  {id: 'JOB-301', task: 'Product copy draft', mode: 'Dry run', state: 'Queued', events: ['Job added to the queue']},
];
let activeJob = jobs[0].id;
let nextJobNumber = 302;
let queuedTask = Object.keys(routes)[0];
let queuedMode = modes[0];

function advanceJob(job, state, notice, events) {
  job.state = state;
  job.events.push(...events);
  Demo.notice(notice);
  renderOrin();
}

function renderOrin() {
  Demo.metrics([
    ['Queued', jobs.filter((job) => job.state === 'Queued').length],
    ['Awaiting review', jobs.filter((job) => job.state === 'Review').length],
    ['Completed', jobs.filter((job) => job.state === 'Complete').length],
    ['Blocked by guard', jobs.filter((job) => job.state === 'Blocked').length],
  ]);
  Demo.toolbar(
    Demo.field('Task', Demo.select(Object.keys(routes), queuedTask, (value) => { queuedTask = value; })),
    Demo.field('Mode', Demo.select(modes, queuedMode, (value) => { queuedMode = value; })),
    Demo.button('Queue job', () => {
      const job = {id: `JOB-${nextJobNumber++}`, task: queuedTask, mode: queuedMode, state: 'Queued', events: ['Job added to the queue']};
      jobs.push(job);
      activeJob = job.id;
      Demo.notice(`${job.id} queued.`);
      renderOrin();
    }),
  );
  Demo.table({
    caption: 'Orchestration jobs',
    headers: ['Job', 'Task', 'Mode', 'State'],
    rows: jobs.map((job) => ({id: job.id, values: [job.id, job.task, job.mode, Demo.badge(job.state)]})),
    active: activeJob,
    onSelect: (id) => { activeJob = id; Demo.notice(''); renderOrin(); },
  });

  const job = jobs.find((entry) => entry.id === activeJob);
  const available = [];
  if (job.state === 'Queued') available.push(Demo.button('Run next step', () => {
    if (job.mode === 'External write request') {
      advanceJob(job, 'Blocked', 'Guard blocked the external write request.', ['Guard checked permissions', 'External write request blocked before worker execution']);
      return;
    }
    advanceJob(job, 'Review', 'Dry-run output is ready for review.', ['Guard approved the dry run', ...routes[job.task], 'Paused for human review']);
  }));
  if (job.state === 'Review') available.push(
    Demo.button('Approve result', () => advanceJob(job, 'Complete', 'Dry run completed.', ['Reviewer approved the result', 'Dry-run result recorded locally'])),
    Demo.button('Requeue', () => advanceJob(job, 'Queued', 'Job sent back to the queue.', ['Reviewer requested another run']), true),
  );

  const detail = [Demo.element('p', `${job.id} · ${job.mode} · ${job.state}`, 'muted')];
  if (available.length) detail.push(Demo.actions(...available));
  Demo.detail(job.task, ...detail, Demo.element('h3', 'Job events'), Demo.timeline(job.events));
}

renderOrin();
