import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Privacy · Recoup" };

export default function Page() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="December 14, 2026"
      sections={[
        ["What we collect", [
          "Only what's needed for your claim: what you type into the chat (for example flight number, route, date, invoice amount, merchant), your email when you ask us to send a claim, and the claim's status.",
        ]],
        ["How we use it", [
          "To check eligibility, draft your letter, send it when you ask, and remind you about follow-ups. We don't sell your data and we don't use it for advertising.",
        ]],
        ["Who we share it with", [
          "The party you're claiming from (airline, client or merchant), only when you tell us to send. Service providers that help run Recoup: AeroDataBox to verify flight times, Resend to deliver emails, Vercel to host the app, and Fetch.ai's Agentverse when you use Recoup in ASI:One.",
        ]],
        ["Where it's stored", [
          "Your claims list is saved in your browser. Emails we send are kept by our email provider for delivery records.",
        ]],
        ["Your choices", [
          "Delete any claim from My claims at any time. To delete everything we hold about you, email us and we'll do it within 30 days.",
        ]],
      ]}
    />
  );
}
