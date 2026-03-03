import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Case from "@/components/Case";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useForm } from "@/hooks/useForm";
import { usePagination } from "@/hooks/usePagination";
import { useTodos, useCreateTodo, useUpdateTodo, useDeleteTodo } from "@/hooks/useTodos";
import { validateForm, parseApiErrors } from "@/utils/validation";
import { toast } from "@/utils/toast";
import InputValidation from "@/pages/Layout/Components/InputValidation";
import TextareaValidation from "@/pages/Layout/Components/TextareaValidation";
import Pagination from "@/pages/Layout/Components/Pagination";
import AddButton from "@/pages/Layout/Components/AddButton";
import SearchEntries from "@/pages/Layout/Components/SearchEntries";
import ModalFooter from "@/pages/Layout/Components/ModalFooter";
import ModalHeader from "@/pages/Layout/Components/ModalHeader";

const INITIAL_VALUES = { title: "", description: "" };

const VALIDATION_RULES = {
    title: { required: "Title is required" },
};

export default function Todo() {
    useDocumentTitle("Todos");
    const navigate = useNavigate();

    // ─── Pagination & Search ─────────────────────────────────────────────
    const pagination = usePagination();

    // ─── TanStack Query ──────────────────────────────────────────────────
    const {
        data: todoData,
        isLoading,
        isError,
    } = useTodos({
        page: pagination.currentPage,
        limit: pagination.perPage,
        search: pagination.debouncedSearch,
    });

    const rows = todoData?.data ?? [];
    const totalPages = todoData?.meta?.totalPages ?? 1;
    const totalRows = todoData?.meta?.total ?? 0;

    const createMutation = useCreateTodo();
    const updateMutation = useUpdateTodo();
    const deleteMutation = useDeleteTodo();

    // ─── Form & Modal State ──────────────────────────────────────────────
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const { formData, errors, handleChange, isValid, reset, setValues } = useForm(INITIAL_VALUES, (data) => validateForm(data, VALIDATION_RULES));

    const isMutating = createMutation.isPending || updateMutation.isPending;

    // ─── Handlers ────────────────────────────────────────────────────────
    const handleAdd = () => {
        setIsEditing(false);
        setEditId(null);
        reset();
    };

    const handleEdit = (row) => {
        setIsEditing(true);
        setEditId(row.id);
        setValues({
            title: row.title,
            description: row.description || "",
        });
    };

    const handleToggleComplete = (row) => {
        updateMutation.mutate({ id: row.id, data: { completed: !row.completed } });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isValid()) return;

        const onSuccess = () => {
            $(".modal").modal("hide");
            reset();
        };

        const onError = (error) => {
            const resData = error.response?.data;
            if (resData?.errors && Array.isArray(resData.errors)) {
                const { formErrors } = parseApiErrors(resData);
                setErrors((prev) => ({ ...prev, ...formErrors }));
            }
        };

        if (isEditing) {
            updateMutation.mutate({ id: editId, data: formData }, { onSuccess, onError });
        } else {
            createMutation.mutate(formData, { onSuccess, onError });
        }
    };

    const handleConfirmDelete = async (id) => {
        const result = await toast.confirmDelete();
        if (result.isConfirmed) {
            deleteMutation.mutate(id);
        }
    };

    // ─── Error handling for 403 ──────────────────────────────────────────
    if (isError) {
        navigate("/403");
        return null;
    }

    // ─── Loading ─────────────────────────────────────────────────────────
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
                <h1 className="mb-1 tw-text-lg">Todos</h1>
            </div>

            <div className="section-body">
                <div className="card">
                    <h3>Table Todos</h3>
                    <div className="card-body px-0">
                        <SearchEntries showing={pagination.perPage} handleShow={pagination.handlePerPageChange} searchTerm={pagination.search} handleSearch={pagination.handleSearch} />
                        <div className="table-responsive">
                            <table className="tw-table-auto">
                                <thead className="tw-sticky tw-top-0">
                                    <tr className="tw-text-gray-700">
                                        <th width="8%" className="text-center">
                                            No
                                        </th>
                                        <th>Title</th>
                                        <th>Description</th>
                                        <th width="12%" className="text-center">
                                            Status
                                        </th>
                                        <th className="text-center">
                                            <i className="fas fa-cog"></i>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length > 0 ? (
                                        rows.map((row, index) => (
                                            <tr key={row.id}>
                                                <td className="text-center">{(pagination.currentPage - 1) * pagination.perPage + index + 1}</td>
                                                <td>{row.title}</td>
                                                <td>{row.description || "-"}</td>
                                                <td className="text-center">
                                                    <button onClick={() => handleToggleComplete(row)} className={`badge ${row.completed ? "badge-success" : "badge-warning"} tw-cursor-pointer`}>
                                                        {row.completed ? "Done" : "Pending"}
                                                    </button>
                                                </td>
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

            {/* Modal */}
            <div className="modal fade" id="formDataModal" aria-labelledby="formDataModalLabel" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <ModalHeader isEditing={isEditing} />
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <InputValidation label="Title" name="title" type="text" value={formData.title} onChange={handleChange} error={errors.title} />
                                <TextareaValidation label="Description" name="description" value={formData.description} onChange={handleChange} error={errors.description} />
                            </div>
                            <ModalFooter isSubmitting={isMutating} />
                        </form>
                    </div>
                </div>
            </div>
        </Case>
    );
}
