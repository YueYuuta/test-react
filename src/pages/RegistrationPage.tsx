import { RegistrationForm, type RegistrationFormValues } from "../components/organisms/RegistrationForm";
import { verifyIdAvailableHttp } from "../services/idVerification";

export default function RegistrationPage() {
const onSubmit = async (v: RegistrationFormValues) => {
    console.log("➡️ enviar", v);
  };

  return (
    <div style={{ padding: 16 }}>
       <RegistrationForm
        onSubmit={onSubmit}
        verifyIdAvailable={verifyIdAvailableHttp} // ← inyectamos el servicio
        //isEditMode={true}
        //defaultValues={{id: "123", name: "Producto 1", description: "Descripción 1", logo: "Logo 1", releaseDate: "2025-01-01", reviewDate: "2026-01-01"}}
      />
    </div>
  );
}
