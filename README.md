# Shaytee’s Treats

The storefront uses Firebase Authentication and Cloud Firestore. Start it with `npm run dev`.

## Firebase setup

The Firebase web configuration is in `src/firebase/firebase.js` and targets the `shaytee-s-treats` project.

1. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
2. Create the Firestore database if it does not exist.
3. Open **Firestore Database → Rules**, paste the contents of `firestore.rules`, and publish them. The app reads products publicly, while product writes and order management require an admin record.
4. Start the site and create the owner account from `/signup`.
5. In **Authentication → Users**, copy that account’s UID. In Firestore, create an `admins` collection document whose document ID is that UID. A field such as `role: "admin"` is optional; document existence grants the admin role under these rules. Sign out and back in. The dashboard seeds the starter products if the products collection is empty.

Do not let users create or edit their own `admins` documents. Admin records should be added only in Firebase Console or from a trusted Admin SDK environment.

## Firestore collections

- `products`: public catalog records; admins can create, edit, and delete.
- `users`: the signed-in customer’s profile.
- `admins`: administrator UIDs, managed outside the client app.
- `orders`: customers can submit and read their own orders; admins can review and update status.
- `messages`: anyone can submit the Contact form; admins can read messages and mark them new, read, or replied.

The cart remains in the customer’s browser so it survives refreshes without requiring sign-in. Checkout requires a Firebase account and writes the order to Firestore. Contact form messages appear live in the admin dashboard; email notifications require a separate Firebase Cloud Function or email service.

The old local API files are no longer used by the storefront. Password reset emails are sent by Firebase Authentication.
