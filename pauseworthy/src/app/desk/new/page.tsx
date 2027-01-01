import Link from "next/link";
import { INDUSTRIES } from "@/content/industries";
import { CompanyForm } from "../CompanyForm";
import { onlyInside } from "../inside";

export default async function NewCompany() {
  await onlyInside();
  return (
    <main id="main" className="desk wrap">
      <p className="crumb"><Link href="/desk">The desk</Link></p>
      <h1>Add a company</h1>
      <div className="desk-narrow">
        <p>Only the name is needed to start. You can fill in the rest as you find it.</p>
        <CompanyForm industries={INDUSTRIES.map(({ slug, name }) => ({ slug, name }))} />
      </div>
    </main>
  );
}
