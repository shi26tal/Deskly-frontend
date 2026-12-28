import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, AlertCircle } from "lucide-react";

import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import { getCategories } from "../../services/categoryService";
import type { Category } from "../../services/categoryService";
import { createTicket } from "../../services/ticketService";
import Input from "../../components/ui/Input";

const CreateTicketPage = () => {
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!accessToken) return;

      try {
        setCategoriesLoading(true);
        setError("");

        const data = await getCategories(accessToken);
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setError("Unable to load categories. Please try again.");
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, [accessToken]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!accessToken) {
      setError("Please log in to create a ticket.");
      return;
    }

    if (!subject.trim() || !description.trim() || !categoryId) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const ticket = await createTicket(
        {
          subject: subject.trim(),
          description: description.trim(),
          category_id: Number(categoryId),
        },
        accessToken,
      );

      setSuccess(true);

      setTimeout(() => {
        navigate(`/customer/tickets/${ticket.id}`);
      }, 1200);
    } catch (error) {
      console.error("Failed to create ticket:", error);
      setError("Unable to create your ticket. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">
          Submit a support ticket
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Provide clear details so we can route your request to the right
          specialist.
        </p>
      </div>

      {success && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle size={20} />
          Ticket created successfully! Redirecting to ticket details...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-xl border border-border bg-white p-6"
      >
        <label className="flex flex-col gap-1.5">

          <Input
            label="Subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., Unable to access my account"
            required
            maxLength={255}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-primary">
            Category <span className="text-red-600">*</span>
          </span>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            disabled={categoriesLoading || categories.length === 0}
            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:bg-gray-50"
          >
            <option value="">
              {categoriesLoading
                ? "Loading categories..."
                : categories.length === 0
                  ? "No categories available"
                  : "Select a category"}
            </option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-primary">
            Description <span className="text-red-600">*</span>
          </span>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            required
            placeholder="Describe what happened and include any relevant details..."
            className="w-full resize-y rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />

          <span className="text-xs text-text-secondary">
            Include relevant error messages or steps to reproduce the issue.
          </span>
        </label>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={loading}
            onClick={() => navigate("/customer/tickets")}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={
              loading || categoriesLoading || categories.length === 0 || success
            }
          >
            {loading ? "Submitting..." : "Submit Ticket"}
          </Button>
        </div>
      </form>
    </main>
  );
};

export default CreateTicketPage;
