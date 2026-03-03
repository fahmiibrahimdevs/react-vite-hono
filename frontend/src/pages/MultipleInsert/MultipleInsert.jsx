import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Case from "@/components/Case";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useForm } from "@/hooks/useForm";
import { usePagination } from "@/hooks/usePagination";
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useCreateMultipleProducts } from "@/hooks/useProducts";
import { validateForm } from "@/utils/validation";
import { toast } from "@/utils/toast";
import InputValidation from "@/pages/Layout/Components/InputValidation";
import TextareaValidation from "@/pages/Layout/Components/TextareaValidation";
import Pagination from "@/pages/Layout/Components/Pagination";
import AddButton from "@/pages/Layout/Components/AddButton";
import SearchEntries from "@/pages/Layout/Components/SearchEntries";
import ModalFooter from "@/pages/Layout/Components/ModalFooter";
import ModalHeader from "@/pages/Layout/Components/ModalHeader";

const INITIAL_VALUES = { name: "", description: "", price: "" };
const INITIAL_MULTIPLE_ROW = { name: "", description: "", price: "" };

const VALIDATION_RULES = {
    name: { required: "Name is required" },
    description: { required: "Description is required" },
    price: {
        required: "Price is required",
        pattern: { value: /^\d+(\.\d{1,2})?$/, message: "Price is invalid" },
    },
};

export default function MultipleInsert() {
    useDocumentTitle("Products - Multiple Insert");
    const navigate = useNavigate();

    // ─── Pagination & Search ─────────────────────────────────────────────
    const pagination = usePagination();

    // ─── TanStack Query ──────────────────────────────────────────────────
    const {
        data: productData,
        isLoading,
        isError,
    } = useProducts({
        page: pagination.currentPage,
        perPage: pagination.perPage,
        search: pagination.debouncedSearch,
    });

    const rows = productData?.data ?? [];
    const totalPages = productData?.last_page ?? 1;
    const totalRows = productData?.total ?? 0;

    const createMutation = useCreateProduct();
    const updateMutation = useUpdateProduct();
    const deleteMutation = useDeleteProduct();
    const multipleCreateMutation = useCreateMultipleProducts();

    // ─── Single Form State ───────────────────────────────────────────────
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const { formData, errors, handleChange, isValid, reset, setValues } = useForm(INITIAL_VALUES, (data) => validateForm(data, VALIDATION_RULES));

    const isMutating = createMutation.isPending || updateMutation.isPending;

    // ─── Multiple Insert State ───────────────────────────────────────────
    const [multipleInputs, setMultipleInputs] = useState([{ ...INITIAL_MULTIPLE_ROW }]);

    const addMultipleRow = () => {
        setMultipleInputs((prev) => [...prev, { ...INITIAL_MULTIPLE_ROW }]);
    };

    const removeMultipleRow = (index) => {
        setMultipleInputs((prev) => prev.filter((_, i) => i !== index));
    };

    const updateMultipleInput = (index, field, value) => {
        setMultipleInputs((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
    };

    // ─── Handlers ────────────────────────────────────────────────────────
    const handleAdd = () => {
        setIsEditing(false);
        setEditId(null);
        reset();
    };

    const handleEdit = (row) => {
        setIsEditing(true);
        setEditId(row.id);
        setValues({ name: row.name, description: row.description, price: row.price });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isValid()) return;

        const onSuccess = () => {
            $(".modal").modal("hide");
            reset();
        };

        if (isEditing) {
            updateMutation.mutate({ id: editId, data: formData }, { onSuccess });
        } else {
            createMutation.mutate(formData, { onSuccess });
        }
    };

    const handleSubmitMultiple = (e) => {
        e.preventDefault();
        multipleCreateMutation.mutate(multipleInputs, {
            onSuccess: () => {
                $(".modal").modal("hide");
                setMultipleInputs([{ ...INITIAL_MULTIPLE_ROW }]);
            },
        });
    };

    const handleConfirmDelete = async (id) => {
        const result = await toast.confirmDelete();
        if (result.isConfirmed) {
            deleteMutation.mutate(id);
        }
    };

    if (isError) {
        navigate("/403");
        return null;
    }

    if (isLoading) {
        return (
            <Case>
                <div className="section-header px-4 tw-rounded-none tw-shadow-md tw-shadow-gray-200 lg:tw-rounded-lg">
                    <h1 className="mb-1 tw-text-lg">Loading...</h1>
                </div>
            </Case>
        );
    }

    return (
        <Case>
            <div className="section-header px-4 tw-rounded-none tw-shadow-md tw-shadow-gray-200 lg:tw-rounded-lg">
                <h1 className="mb-1 tw-text-lg">Products</h1>
                <button data-toggle="modal" data-target="#formDataMultipleModal" onClick={handleAdd} className="btn btn-outline-primary ml-auto">
                    Add Multiple
                </button>
            </div>

            <div className="section-body">
                <div className="card">
                    <h3>Table Products</h3>
                    <div className="card-body px-0">
                        <SearchEntries showing={pagination.perPage} handleShow={pagination.handlePerPageChange} searchTerm={pagination.search} handleSearch={pagination.handleSearch} />
                        <div className="table-responsive tw-max-h-96">
                            <table>
                                <thead className="tw-sticky tw-top-0">
                                    <tr className="tw-text-gray-700">
                                        <th width="15%" className="text-center">
                                            No
                                        </th>
                                        <th>Name Product</th>
                                        <th>Description</th>
                                        <th>Price</th>
                                        <th className="text-center">
                                            <i className="fas fa-cog"></i>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length > 0 ? (
                                        rows.map((row, index) => (
                                            <tr key={row.id}>
                                                <td className="text-center">{index + 1}</td>
                                                <td>{row.name}</td>
                                                <td>{row.description}</td>
                                                <td>{row.price}</td>
                                                <td className="text-center">
                                                    <button onClick={() => handleEdit(row)} className="btn btn-primary mr-2" data-toggle="modal" data-target="#formDataModal">
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button onClick={() => handleConfirmDelete(row.id)} className="btn btn-danger">
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center">
                                                No data available in the table
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination currentPage={pagination.currentPage} showing={pagination.perPage} totalRows={totalRows} totalPages={totalPages} handlePageChange={pagination.handlePageChange} />
                    </div>
                </div>
                <AddButton handleAdd={handleAdd} />
            </div>

            {/* Multiple Insert Modal */}
            <div className="modal fade" id="formDataMultipleModal" aria-hidden="true">
                <div className="modal-dialog modal-lg">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Add Multiple Data</h5>
                            <button type="button" onClick={addMultipleRow}>
                                <span aria-hidden="true">
                                    <i className="fas fa-plus-square tw-text-2xl"></i>
                                </span>
                            </button>
                        </div>
                        <form onSubmit={handleSubmitMultiple}>
                            <div className="modal-body">
                                <table>
                                    <thead>
                                        <tr className="text-center">
                                            <th>Product name</th>
                                            <th>Description</th>
                                            <th>Price</th>
                                            <th width="12%">
                                                <i className="fas fa-cogs"></i>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {multipleInputs.map((input, index) => (
                                            <tr key={index}>
                                                <td>
                                                    <input value={input.name} className="form-control" onChange={(e) => updateMultipleInput(index, "name", e.target.value)} />
                                                </td>
                                                <td>
                                                    <input value={input.description} className="form-control" onChange={(e) => updateMultipleInput(index, "description", e.target.value)} />
                                                </td>
                                                <td>
                                                    <input value={input.price} className="form-control" onChange={(e) => updateMultipleInput(index, "price", e.target.value)} />
                                                </td>
                                                <td className="text-center">
                                                    <button type="button" className="btn btn-danger" onClick={() => removeMultipleRow(index)}>
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <ModalFooter isSubmitting={multipleCreateMutation.isPending} />
                        </form>
                    </div>
                </div>
            </div>

            {/* Single Insert/Edit Modal */}
            <div className="modal fade" id="formDataModal" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <ModalHeader isEditing={isEditing} />
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <InputValidation label="Product name" name="name" type="text" value={formData.name} onChange={handleChange} error={errors.name} />
                                <TextareaValidation label="Description" name="description" value={formData.description} onChange={handleChange} error={errors.description} />
                                <InputValidation label="Price" name="price" type="number" value={formData.price} onChange={handleChange} error={errors.price} />
                            </div>
                            <ModalFooter isSubmitting={isMutating} />
                        </form>
                    </div>
                </div>
            </div>
        </Case>
    );
}
