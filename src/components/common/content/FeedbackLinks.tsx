import Link from "@/components/common/ui/Link";
import { FEEDBACK_URL } from "@/config/constants";
import { FOOTER_CONTACT_EMAIL, navLinks } from "@/config/navigation";

/** The support email and the feedback form, worded to end a sentence such as "Contact us at". */
export default function FeedbackLinks() {
  return (
    <>
      <Link href={navLinks.contact.href}>{FOOTER_CONTACT_EMAIL}</Link> or fill out our{" "}
      <Link href={FEEDBACK_URL}>feedback form</Link>
    </>
  );
}
