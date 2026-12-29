"use client";

import { useCallback, useEffect, useState } from "react";
import { getAllEnquiries, OemEnquiry, subscribeEnquiries, syncEnquiriesFromApi } from "@/lib/enquiry-store";

export function useEnquiries() {
  const [enquiries, setEnquiries] = useState<OemEnquiry[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    setEnquiries(getAllEnquiries());
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
    syncEnquiriesFromApi().then(refresh);
    return subscribeEnquiries(refresh);
  }, [refresh]);

  return { enquiries, ready, refresh };
}
