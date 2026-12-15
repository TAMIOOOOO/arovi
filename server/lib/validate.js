// Validates and cleans the contact form data before anything is sent to Gemini.

// Must match the <option value="..."> list in contact.tsx
export const SERVICES = {
  'electrical-design': 'Electrical System Design',
  'design-build': 'Electrical Design and Build',
  'load-assessment': 'Electrical Load Assessment',
  'load-balancing': 'Electrical Load Balancing',
  troubleshooting: 'Electrical Troubleshooting',
  rectification: 'Electrical Rectification',
  'design-review': 'Electrical Design Review',
  other: 'Other',
}

export const MEETING_TYPES = {
  online: 'Online meeting',
  onsite: 'On-site meeting',
}

const MAX = { name: 60, email: 120, phone: 30, details: 2000 }

// strips control characters, trims, and removes < > so customer text can't break out of the prompt tags
function clean(value, max) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, max)
}

export function validateContact(body) {
  const b = body && typeof body === 'object' ? body : {}
  const errors = {}

  const data = {
    firstName: clean(b.firstName, MAX.name),
    lastName: clean(b.lastName, MAX.name),
    email: clean(b.email, MAX.email),
    phone: clean(b.phone, MAX.phone),
    service: clean(b.service, 40),
    meetingDate: clean(b.meetingDate, 10),
    meetingTime: clean(b.meetingTime, 5),
    meetingType: clean(b.meetingType, 10),
    projectDetails: clean(b.projectDetails, MAX.details),
  }

  if (!data.firstName) errors.firstName = 'First name is required.'
  if (!data.lastName) errors.lastName = 'Last name is required.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'A valid email is required.'
  if (!data.phone) errors.phone = 'Contact number is required.'
  if (!Object.hasOwn(SERVICES, data.service)) errors.service = 'Please choose a service.'
  if (!data.projectDetails) errors.projectDetails = 'Project details are required.'
  if (typeof b.projectDetails === 'string' && b.projectDetails.length > MAX.details)
    errors.projectDetails = `Project details must be ${MAX.details} characters or fewer.`

  // optional fields: empty is fine, wrong format is not
  if (data.meetingDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.meetingDate)) errors.meetingDate = 'Invalid date.'
  if (data.meetingTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.meetingTime)) errors.meetingTime = 'Invalid time.'
  if (data.meetingType && !Object.hasOwn(MEETING_TYPES, data.meetingType)) errors.meetingType = 'Invalid meeting type.'

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data }
}