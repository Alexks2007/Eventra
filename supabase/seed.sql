-- EVENTRA Seed Data: Unified Organisations & RSET Campus Venues
-- Run after applying migrations 0001 and 0002.

-- ============================================================================
-- 1. UNIFIED ORGANISATIONS DIRECTORY (16 Campus Organisations)
-- ============================================================================
insert into public.organisations (slug, name, type, department, description, status)
values
  ('ieee', 'IEEE', 'Club / Organization', null, 'Student branch advancing electrical engineering, computing, and technical workshops at RSET.', 'active'),
  ('iedc', 'IEDC', 'Club / Organization', null, 'Innovation and Entrepreneurship Development Cell supporting student startups and product sprints.', 'active'),
  ('iic', 'IIC', 'Club / Organization', null, 'Institution''s Innovation Council fostering campus-wide ideation, prototyping, and patent awareness.', 'active'),
  ('cyberblitz', 'Cyberblitz', 'Department Association', 'CSE', 'Department Association of Computer Science & Engineering hosting hackathons, CTFs, and developer labs.', 'active'),
  ('electronauts', 'Electronauts', 'Department Association', 'ECE', 'Department Association of Electronics & Communication Engineering driving robotics and hardware builds.', 'active'),
  ('nss', 'NSS', 'Club / Organization', null, 'National Service Scheme unit leading community outreach, blood donation drives, and campus sustainability.', 'active'),
  ('csi', 'CSI', 'Club / Organization', null, 'Computer Society of India student chapter focused on software engineering and coding contests.', 'active'),
  ('acm', 'ACM', 'Club / Organization', null, 'Association for Computing Machinery chapter organizing algorithmic contests and systems workshops.', 'active'),
  ('debate-club', 'Debate Club', 'Club / Organization', null, 'Parliamentary debating, Model UN, and public speaking forum at RSET.', 'active'),
  ('articon', 'Articon', 'Club / Organization', null, 'Fine arts, illustration, campus mural, and visual design collective.', 'active'),
  ('quiz-club', 'Quiz Club', 'Club / Organization', null, 'Inter-collegiate quizzing society spanning tech, pop culture, science, and general knowledge.', 'active'),
  ('malhaar-music-club', 'Malhaar Music Club', 'Club / Organization', null, 'Campus music collective for acoustic sessions, bands, and live stage performances.', 'active'),
  ('pravahaa-dance-club', 'Pravahaa Dance Club', 'Club / Organization', null, 'Choreography, contemporary, and classical dance ensemble representing RSET across fests.', 'active'),
  ('apptronics', 'Apptronics', 'Club / Organization', null, 'Mobile application development and embedded systems tinkerers club.', 'active'),
  ('i-trax', 'I-Trax', 'Department Association', 'IT', 'Department Association of Information Technology organizing cloud, UI/UX, and full-stack events.', 'active'),
  ('eluxtra', 'Eluxtra', 'Department Association', 'EEE', 'Department Association of Electrical & Electronics Engineering hosting power systems and energy challenges.', 'active')
on conflict (slug) do update set
  name = excluded.name,
  type = excluded.type,
  department = excluded.department,
  description = excluded.description,
  status = excluded.status;

-- ============================================================================
-- 2. CENTRALIZED RSET CAMPUS VENUES (14 Predefined Venues)
-- ============================================================================
insert into public.venues (slug, name, building, venue_type, description, status)
values
  ('gallery-hall', 'Gallery Hall', 'Hackathon / Event Venues', 'Hall', 'Known campus location where hackathons are conducted.', 'active'),
  ('multimedia-hall', 'Multimedia Hall', 'Hackathon / Event Venues', 'Hall', 'Known campus location where hackathons are conducted.', 'active'),
  ('new-canteen', 'New Canteen', 'Hackathon / Event Venues', 'Event Venue', 'Known campus location where hackathons are conducted.', 'active'),
  ('amphitheatre', 'Amphitheatre', 'Outdoor Venue', 'Outdoor Space', 'Open natural space suitable for dance competitions, performances and other outdoor activities.', 'active'),
  ('lecture-hall-1', 'Lecture Hall 1', 'Main Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('lecture-hall-2', 'Lecture Hall 2', 'Main Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('lecture-hall-3', 'Lecture Hall 3', 'Main Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('lecture-hall-4', 'Lecture Hall 4', 'Main Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('lecture-hall-5', 'Lecture Hall 5', 'Main Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('ke-lecture-hall-1', 'KE Lecture Hall 1', 'KE Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('ke-lecture-hall-2', 'KE Lecture Hall 2', 'KE Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('ke-lecture-hall-3', 'KE Lecture Hall 3', 'KE Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('ke-lecture-hall-4', 'KE Lecture Hall 4', 'KE Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active'),
  ('ke-lecture-hall-5', 'KE Lecture Hall 5', 'KE Building', 'Classroom', 'Classroom that can also be used as an event venue.', 'active')
on conflict (slug) do update set
  name = excluded.name,
  building = excluded.building,
  venue_type = excluded.venue_type,
  description = excluded.description,
  status = excluded.status;
