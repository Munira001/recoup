import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Terms · Recoup" };

export default function Page() {
  return (
    <LegalPage
      title="Terms of service"
      updated="December 14, 2026"
      sections={[
        ["What Recoup does", [
          "Recoup checks whether you're owed money for delayed or cancelled flights, unpaid invoices and unwanted subscription charges. It explains the rules that apply, drafts claim letters, sends them when you ask, and reminds you about follow-ups and deadlines.",
          "Recoup is not a law firm and does not give legal advice. Eligibility results are estimates based on the information you give and, for flights, public flight data. Please check every letter before it is sent.",
        ]],
        ["Authorization to act for you", [
          "When you tap File or Send and give your email, you authorize Recoup to prepare and send that specific claim on your behalf, in your name, with you in copy. Recoup never files anything without that step.",
          "You confirm the details you provide are true and that you have the right to make the claim. You can withdraw a claim at any time by replying to any Recoup email.",
        ]],
        ["Pricing", [
          "Checking a claim is free. If money is recovered, Recoup charges a 20% success fee on the amount recovered. If nothing is recovered, you pay nothing.",
          "Recoup never holds your money. Airlines, clients and merchants pay you directly.",
        ]],
        ["Your responsibilities", [
          "Keep your evidence (boarding passes, bookings, invoices, receipts) and reply to the other party if they ask you directly. Recoup's reminders don't replace legal deadlines, so act before them.",
        ]],
        ["Limits", [
          "Recoup is provided as is. We aren't responsible for decisions made by airlines, clients, merchants, courts or regulators, or for losses beyond the fees you paid us.",
        ]],
      ]}
    />
  );
}
