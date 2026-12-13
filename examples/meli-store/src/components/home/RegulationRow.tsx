/* eslint-disable @next/next/no-img-element */
import { getRegulationRow } from "@/lib/home-data";

export default async function RegulationRow() {
  const data = await getRegulationRow();
  return (
    <section className="regulation-row">
      <div className="container">
        <div className="container-regulation-row">
          <div>
            <div className="help-email">
              <a className="help-email__link" href="#">
                <img className="help-email__icon" src={data.helpIcon} alt="email" />
                <span className="help-email__email">{data.helpEmail}</span>
              </a>
            </div>
          </div>
          <div>
            <div className="national-insurance-info">
              <a className="national-insurance-info__link" href="#">
                <img className="national-insurance-info__image" src={data.insuranceLogo} height={56} alt="Superintendencia de Seguros de la Nación" />
              </a>
            </div>
          </div>
          <div>
            <div className="financial-user-info">
              <a className="financial-user-info__link" href="#">
                <img className="financial-user-info__image" src={data.financialUserLogo} height={56} alt="Usuarios Financieros" />
              </a>
            </div>
          </div>
          <div className="afip">
            <a href="#" className="afip-link">
              <img src={data.fiscalData} alt="afip" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
