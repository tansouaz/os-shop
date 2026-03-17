export const getGuestId = () => {
  let guestId = localStorage.getItem("guest_id");
  if (!guestId) {
    guestId = crypto.randomUUID();
    localStorage.setItem("guest_id", guestId);
  }
  return guestId;
};

export const getStoredUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};
// export const getGuestId = () => {
//   let guestId = localStorage.getItem("guest_id");
//   if (!guestId) {
//     guestId = crypto.randomUUID();
//     localStorage.setItem("guest_id", guestId);
//   }
//   return guestId;
// };

// export const getStoredUser = () => {
//   const user = localStorage.getItem("user");
//   return user ? JSON.parse(user) : null;
// };

// export function getGuestId() {
//   let guestId = localStorage.getItem("guest_id");

//   if (!guestId) {
//     guestId = "guest_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
//     localStorage.setItem("guest_id", guestId);
//   }

//   return guestId;
// }

// export function getStoredUser() {
//   const rawUser = localStorage.getItem("user");

//   if (!rawUser) return null;

//   try {
//     return JSON.parse(rawUser);
//   } catch (error) {
//     return null;
//   }
// }
