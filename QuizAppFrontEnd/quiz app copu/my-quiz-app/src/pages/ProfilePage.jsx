import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/profilepage.css";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    firstname: "",
    lastname: "",
    age: "",
    standard: "",
    email: ""
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch("http://localhost:4000/api/profile/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
       
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            navigate("/login");
            return;
          }
          throw new Error("Failed to fetch profile. Please log in again.");
        }

        const data = await response.json();
        setProfile({
          firstname: data.firstname || "",
          lastname: data.lastname || "",
          age: data.age || "",
          standard: data.standard || "",
          email: data.email || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("http://localhost:4000/api/profile/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstname: profile.firstname,
          lastname: profile.lastname,
          age: Number(profile.age),
          standard: Number(profile.standard),
        }),
      });

      if (!response.ok) {
        const errMsg = await response.text();
        // Handle invalid/expired token during update
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
        throw new Error(errMsg || "Failed to update profile.");
      }

      const updatedProfile = await response.json();
      setProfile({
        firstname: updatedProfile.firstname || "",
        lastname: updatedProfile.lastname || "",
        age: updatedProfile.age || "",
        standard: updatedProfile.standard || "",
        email: updatedProfile.email || "",
      });
      setIsEditing(false);
      setSuccess("Profile updated successfully ✅");
    } catch (err) {
      setError(err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="profile-page-container">
        <div className="profile-page">
          <h2>Loading Profile...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page-container">
      <div className="profile-page">
        <h2>🧑‍🚀 User Profile</h2>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        <form onSubmit={handleUpdateProfile}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={profile.email} disabled />
          </div>
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              name="firstname"
              value={profile.firstname}
              onChange={handleInputChange}
              disabled={!isEditing}
              placeholder="Enter First Name"
              required
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              name="lastname"
              value={profile.lastname}
              onChange={handleInputChange}
              disabled={!isEditing}
              placeholder="Enter Last Name"
              required
            />
          </div>
          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              name="age"
              value={profile.age}
              onChange={handleInputChange}
              disabled={!isEditing}
              placeholder="Enter Your Age"
              required
            />
          </div>
          <div className="form-group">
            <label>Standard/Grade</label>
            <input
              type="number"
              name="standard"
              value={profile.standard}
              onChange={handleInputChange}
              disabled={!isEditing}
              placeholder="Enter Your Grade"
              required
            />
          </div>

          {isEditing ? (
            <button type="submit">Save Changes 💾</button>
          ) : (
            <button type="button" onClick={() => setIsEditing(true)}>
              Edit Profile ✏️
            </button>
            
          )}
          
<button
  type="button"
  onClick={() => navigate("/")}
  className="home-button"
>
  🏠 Home Page
</button>
        </form>
      </div>
    </div>

    
  );
}
