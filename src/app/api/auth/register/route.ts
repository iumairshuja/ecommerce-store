import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { RegisterCredentials, AuthResponse } from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;

interface ValidationError {
  field: string;
  message: string;
}

function validateRegistrationData(data: RegisterCredentials): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push({ field: "name", message: "Name must be at least 2 characters long" });
  }

  if (!data.email || !EMAIL_REGEX.test(data.email)) {
    errors.push({ field: "email", message: "Invalid email format" });
  }

  if (!data.password || data.password.length < PASSWORD_MIN_LENGTH) {
    errors.push({ 
      field: "password", 
      message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters long` 
    });
  }

  if (data.password && !/[A-Z]/.test(data.password)) {
    errors.push({ 
      field: "password", 
      message: "Password must contain at least one uppercase letter" 
    });
  }

  if (data.password && !/[a-z]/.test(data.password)) {
    errors.push({ 
      field: "password", 
      message: "Password must contain at least one lowercase letter" 
    });
  }

  if (data.password && !/[0-9]/.test(data.password)) {
    errors.push({ 
      field: "password", 
      message: "Password must contain at least one number" 
    });
  }

  return errors;
}

export async function POST(request: NextRequest): Promise<NextResponse<AuthResponse>> {
  try {
    const body: RegisterCredentials = await request.json();

    const validationErrors = validateRegistrationData(body);
    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: validationErrors.map(e => e.message).join(", "),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email: body.email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User with this email already exists",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(body.password, 12);

    const user = await User.create({
      name: body.name.trim(),
      email: body.email.toLowerCase(),
      password: hashedPassword,
    });

    return NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
        user: {
          _id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during registration",
      },
      { status: 500 }
    );
  }
}
