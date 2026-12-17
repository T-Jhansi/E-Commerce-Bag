"use client";

import { useCallback, useEffect, useState } from "react";
import { Order } from "@/lib/types";
import { getAllOrders, getOrderById, subscribeOrders, syncAllOrdersFromApi, syncOrderFromApi } from "@/lib/order-store";

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    setOrders(getAllOrders());
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
    syncAllOrdersFromApi();
    return subscribeOrders(refresh);
  }, [refresh]);

  return { orders, ready, refresh };
}

export function useOrder(id: string | undefined) {
  const [order, setOrder] = useState<Order | undefined>(undefined);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    if (!id) {
      setOrder(undefined);
      setReady(true);
      return;
    }
    setOrder(getOrderById(id));
    setReady(true);
  }, [id]);

  useEffect(() => {
    refresh();
    if (id) syncOrderFromApi(id);
    return subscribeOrders(refresh);
  }, [refresh, id]);

  return { order, ready, refresh };
}
