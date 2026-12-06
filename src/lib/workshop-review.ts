export interface WorkshopItem {
  id: string;
  text: string;
}

export interface WorkshopSection {
  id: string;
  title: string;
  items: WorkshopItem[];
}

/** Validation workshop corrections, plus the super-admin activity log. */
export const WORKSHOP_SECTIONS: WorkshopSection[] = [
  {
    id: "A",
    title: "Mobile app",
    items: [
      { id: "1", text: "Publish the mobile app on the App Store. The Volunteers, Members & Youth Development Department will cover all costs." },
      { id: "2", text: "Keep the language the user selected. The app and the website must not switch language by themselves after being resumed." },
      { id: "3", text: "Show both the Ethiopian and Gregorian calendars." },
    ],
  },
  {
    id: "B",
    title: "Registration forms",
    items: [
      { id: "4", text: "Add a volunteer profile section to the registration form, with a dropdown of professions and other volunteer types." },
      { id: "5", text: "Add separate registration forms for school clubs, youth clubs, and organizations." },
      { id: "6", text: "On the membership form, add a short description for each membership type." },
      { id: "7", text: "Add an Excel template so corporate members can be imported in bulk." },
    ],
  },
  {
    id: "C",
    title: "Membership types and renewal",
    items: [
      { id: "8", text: "Allow a Regular Member to upgrade to an Individual Lifetime or Family Lifetime membership." },
      { id: "9", text: "Add a renewal option for Individual Lifetime and Family Lifetime members. After the first payment they pay no more than 120 per year." },
    ],
  },
  {
    id: "D",
    title: "Branch structure and lists",
    items: [
      { id: "10", text: "Combine Bahir Dar and North Gojjam as one zonal branch under Amhara." },
      { id: "11", text: "Create a woreda list section next to the zonal branch list." },
      { id: "12", text: "Add Kaffa Zonal Branch, which is missing when scrolling the zonal list." },
      { id: "13", text: "Remove Moyale from the Oromia zonal list and add it to the regional branch list." },
    ],
  },
  {
    id: "E",
    title: "Dashboard, reports and notifications",
    items: [
      { id: "14", text: "Show the number of volunteers and other key information on the dashboard." },
      { id: "15", text: "Generate separate reports for each zonal and regional branch." },
      { id: "16", text: "Send notifications separately for each admin level: zonal, regional, and super admin." },
    ],
  },
  {
    id: "F",
    title: "Website admin access",
    items: [
      { id: "17", text: "Review and revise the restrictions on admin roles." },
      { id: "18", text: "Let regional admins see the zone and woreda lists." },
      { id: "19", text: "Let super admins edit admin profiles and delete errors." },
    ],
  },
  {
    id: "G",
    title: "Organizations, certificates and templates",
    items: [
      { id: "20", text: "On the organization page, add an Add action so admins can import previously recorded members." },
      { id: "21", text: "Add a certificate template for organizations." },
      { id: "22", text: "Add the registration date to the membership template." },
    ],
  },
  {
    id: "H",
    title: "Admin accountability",
    items: [
      { id: "23", text: "Super admin can see who signed in and which account made each change." },
    ],
  },
];

export const WORKSHOP_ITEM_COUNT = WORKSHOP_SECTIONS.reduce((sum, section) => sum + section.items.length, 0);
