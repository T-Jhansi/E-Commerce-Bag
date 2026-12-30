"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAllSubscribers,
  NewsletterSubscriber,
  subscribeNewsletterChanges,
  syncNewsletterFromApi,
} from "@/lib/newsletter-store";

export function useNewsletterSubscribers() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    setSubscribers(getAllSubscribers());
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
    syncNewsletterFromApi().then(refresh);
    return subscribeNewsletterChanges(refresh);
  }, [refresh]);

  return { subscribers, ready };
}
