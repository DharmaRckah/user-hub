import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { verifyEmailApi } from "../api/auth";
export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [message, setMessage] = useState("Verifying...");
  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      setMessage("Verification token is missing");
      return;
    }
    verifyEmailApi(token)
      .then((r) => setMessage(r.data.message))
      .catch((e) =>
        setMessage(e.response?.data?.message || "Verification failed"),
      );
  }, [params]);
  return (
    <div className="container card">
      <h1>Email verification</h1>
      <p>{message}</p>
    </div>
  );
}
