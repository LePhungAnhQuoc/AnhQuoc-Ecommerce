import { deleteProduct, getProduct, updateProduct, validateProduct } from '../../../../lib/products';
import { hasAdminSession } from '../../../../lib/admin-auth';

export async function GET(request, { params }) {
	try {
		const product = await getProduct((await params).id);
		if (!product) {
			return Response.json({ error: 'Product not found.' }, { status: 404 });
		}

		return Response.json(product);
	} catch (error) {
		return Response.json({ error: error.message }, { status: 500 });
	}
}

export async function PATCH(request, { params }) {
	try {
		if (!(await hasAdminSession())) {
			return Response.json({ error: 'Admin access required.' }, { status: 401 });
		}

		const validation = validateProduct(await request.json());
		if (validation.error) {
			return Response.json({ error: validation.error }, { status: 400 });
		}

		const product = await updateProduct((await params).id, validation.value);
		if (!product) {
			return Response.json({ error: 'Product not found.' }, { status: 404 });
		}

		return Response.json(product);
	} catch (error) {
		return Response.json({ error: error.message }, { status: 500 });
	}
}

export async function DELETE(request, { params }) {
	try {
		if (!(await hasAdminSession())) {
			return Response.json({ error: 'Admin access required.' }, { status: 401 });
		}

		const deleted = await deleteProduct((await params).id);
		if (!deleted) {
			return Response.json({ error: 'Product not found.' }, { status: 404 });
		}

		return Response.json({ success: true });
	} catch (error) {
		return Response.json({ error: error.message }, { status: 500 });
	}
}
