'use strict';
// Owner-approved professional identity, shared by page generators.
const name = 'יוני סויסה';
const title = 'קרימינולוג קליני ומטפל רגשי בעזרת כלבים';
const identity = name + ' - ' + title;
const description = 'קרימינולוג קליני (M.A.), בעל תעודת מקצוע מטעם משרד הבריאות, ומטפל רגשי בעזרת כלבים';
function person(origin = 'https://derech-hakelev.com') {
 return {
  '@type': 'Person', '@id': origin + '/#yoni', name,
  jobTitle: ['קרימינולוג קליני', 'מטפל רגשי בעזרת כלבים'], description,
  worksFor: {'@id': origin + '/#organization'},
  alumniOf: {'@type': 'CollegeOrUniversity', name: 'המכללה האקדמית אשקלון'},
  hasCredential: [
   {'@type': 'EducationalOccupationalCredential', name: 'תואר ראשון בקרימינולוגיה (B.A.)'},
   {'@type': 'EducationalOccupationalCredential', name: 'תואר שני בקרימינולוגיה קלינית עם תזה (M.A.)'},
   {'@type': 'EducationalOccupationalCredential', name: 'תעודת מקצוע מטעם משרד הבריאות', credentialCategory: 'תעודת מקצוע', recognizedBy: {'@type': 'GovernmentOrganization', name: 'משרד הבריאות'}}
  ]
 };
}
module.exports = {name, title, identity, description, person};
