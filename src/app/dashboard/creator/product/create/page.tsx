'use client';

import React, {useContext} from "react";
import ProductForm from "@/components/backend/product/ProductForm";
import AccessGuard from "@/context/AccessGuard";
import {AuthContext} from "@/context/AuthProvider";

export default function CreateProductPage() {
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const emptyProduct: any = {
    id: undefined,
    uuid: "",
    code: "",
    name: "",
    cover: "",
    description: "",
    category: "",
    categoryName: "",
    productType: "",
    creatorName: user?.name,
    status: "",
    level: "",
    price: 0,
    modules: 0,
    totalVideoHours: 0,
    pages: 0,
    webinarMinutes: 0,
    webinarDate: null,
    webinarTime: null,
    webinarMeetingLink: null,
    shortDesc: "",
    learnPoints: [],
    audience: [],
    curriculum: [],
    rejectionReason: undefined,
  };

  return (
    <AccessGuard roles={["creator"] } redirectTo="/dashboard/sign-in">
      <ProductForm
        initialProduct={emptyProduct}
        mode="create"
      />
    </AccessGuard>
  );
}
