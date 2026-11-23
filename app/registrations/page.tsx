import { RequiredPage } from "@/components/required-page";
import { RegistrationTemplate } from "@/lib/puck/registration-template";
export const metadata = { title: "Registration" };
export default function Registration() {
  return (
    <RequiredPage slug="registrations">
      <RegistrationTemplate />
    </RequiredPage>
  );
}
