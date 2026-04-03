import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Edit } from "lucide-react";
import api from "../services/api";

const MeasurementDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["measurement", id],
    queryFn: async () => {
      const res = await api.get(`/measurement/${id}`);
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-80">
        Loading...
      </div>
    );
  }

  if (!data) return <p>No measurement found</p>;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 text-gray-400 cursor-pointer" />
          </button>

          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Measurement Details
            </h1>
            <p className="text-sm text-gray-500">
              View complete measurement record
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate(`/measurement/${id}/edit`)}
          className="flex items-center px-4 py-2 bg-gray-900 cursor-pointer text-white text-sm rounded-lg hover:bg-gray-800"
        >
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </button>
      </div>

      {/* Customer Info */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-medium text-gray-500 mb-3 uppercase">
          Customer
        </h2>

        <div className="space-y-1">
          <p className="text-gray-900 font-medium">{data.customerName}</p>
          <p className="text-sm text-gray-500">{data.phone}</p>
        </div>
      </div>

      {/* Kameez */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-medium text-gray-500 mb-4 uppercase">
          Kameez Measurements
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <Field label="Lambai" value={data.kameezLambai} />
          <Field label="Aasteen" value={data.aasteen} />
          <Field label="Teera" value={data.teera} />
          <Field label="Chorai" value={data.chorai} />
          <Field label="Kalar Type" value={data.kalarType} />
        </div>
      </div>

      {/* Shalwar */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-medium text-gray-500 mb-4 uppercase">
          Shalwar Measurements
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <Field label="Type" value={data.shalwarType} />
          <Field label="Lambai" value={data.shalwarLambai} />
          <Field label="Paancha" value={data.paancha} />
          <Field label="Pocket" value={data.shalwarPocket} />
          <Field label="Ghair" value={data.shalwarGhair} />
        </div>
      </div>

      {/* Stitching */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-medium text-gray-500 mb-4 uppercase">
          Stitching Details
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <Field label="Silai Type" value={data.silaiType} />
          <Field label="Daman" value={data.damanType} />
          <Field label="Kuff" value={data.kuffType} />
        </div>
      </div>

      {/* Extra */}
      {data.extraDetails && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-2 uppercase">
            Extra Details
          </h2>

          <p className="text-sm text-gray-700 leading-relaxed">
            {data.extraDetails}
          </p>
        </div>
      )}
    </div>
  );
};

/* Reusable Field */
const Field = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-400">{label}</p>
    <p className="font-medium text-gray-900">
      {value || "—"}
    </p>
  </div>
);

export default MeasurementDetail;