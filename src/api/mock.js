/**
 * mock.js — local placeholder data so the Profile tab runs without a backend.
 * Field names mirror the Django UserProfile / boards / follows shapes so that
 * swapping to the real API (USE_MOCK = false in profiles.js) is a drop-in.
 */
const UN = (id, w = 800) =>
  `https://images.unsplash.com/${id}?w=${w}&auto=format&q=80`

export const MOCK_ME = {
  user_id: 42,
  username: 'dain_architect',
  email: 'dain@example.com',
  display_name: 'Dain Kim',
  role: 'Architecture Student',
  affiliation: 'Korea University',
  avatar_url: null,
  // 추가 항목 (maps to UserProfile.external_links JSON)
  items: [],
  following_count: 4,
  follower_count: 3,
  board_count: 3,
  /* Notification preferences — 5 categories × 2 channels (push / email).
     Defaults: security ON (locked in UI), marketing OFF, others ON. */
  notifications: {
    social:    { push: true,  email: true  },
    content:   { push: true,  email: true  },
    security:  { push: true,  email: true  },
    recommend: { push: true,  email: false },
    marketing: { push: false, email: false },
  },
}

export const MOCK_FOLLOWING = [
  { user_id: 11, username: 'sanaa_fan', display_name: 'Mina Park', board_count: 8 },
  { user_id: 12, username: 'kuma_lover', display_name: 'Joon Lee', board_count: 14 },
  { user_id: 13, username: 'concrete_obs', display_name: 'Hyemi Choi', board_count: 5 },
  { user_id: 14, username: 'brutalist_kr', display_name: 'Seungwoo Kim', board_count: 22 },
]

export const MOCK_FOLLOWERS = [
  { user_id: 11, username: 'sanaa_fan', display_name: 'Mina Park', board_count: 8 },
  { user_id: 21, username: 'junior_arch', display_name: 'Yujin Han', board_count: 3 },
  { user_id: 22, username: 'studio_kim', display_name: 'Studio Kim', board_count: 17 },
]

export const MOCK_BOARDS = [
  {
    id: 1,
    name: 'Graduation Project Reference Pack 2026',
    overview:
      'Final studio submission focusing on contemporary art spaces with permeable boundaries between gallery and city.',
    summary: 'Museums · cultural spaces · permeable boundaries',
    project_count: 14,
    date: '2026.03.14',
    visibility: 'public',
    photos: [
      UN('photo-1487958449943-2429e8be8625'),
      UN('photo-1545324418-cc1a3fa10c00'),
      UN('photo-1503387762-592deb58ef4e'),
    ],
  },
  {
    id: 2,
    name: 'Museum References',
    overview:
      'Curated examples of restraint and atmosphere in museum architecture, focused on light and material.',
    summary: 'SANAA · Zumthor · Ando',
    project_count: 8,
    date: '2026.04.02',
    visibility: 'public',
    photos: [
      UN('photo-1497366216548-37526070297c'),
      UN('photo-1486718448742-163732cd1544'),
      UN('photo-1496564203457-11bb12075d90'),
    ],
  },
  {
    id: 3,
    name: 'Brutalist Civic',
    overview:
      'Concrete-led public buildings exploring weight, light, and texture as a civic gesture.',
    summary: 'Raw concrete · civic presence',
    project_count: 5,
    date: '2026.04.20',
    visibility: 'private',
    photos: [
      UN('photo-1518563620770-22fa6c0cf7c1'),
      UN('photo-1493663284031-b7e3aefcae8e'),
      UN('photo-1517089596392-fb9a9033e05b'),
    ],
  },
]
