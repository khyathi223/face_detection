/** Module 3: Person Identification & Face Verification page */
import { useState, useCallback, useEffect } from 'react';
import {
  FiUserCheck,
  FiUserPlus,
  FiSearch,
  FiTrash2,
  FiCamera,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import DragDropUpload from '../components/DragDropUpload';
import ResultCard from '../components/ResultCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  registerPerson,
  verifyPerson,
  getRegisteredPersons,
  deleteRegisteredPerson,
  getImageUrl,
} from '../services/api';
import { useToast } from '../context/ToastContext';

export default function FaceVerification() {
  const [activeTab, setActiveTab] = useState('register');
  const [loading, setLoading] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regFiles, setRegFiles] = useState([]);
  const [regPreviews, setRegPreviews] = useState([]);
  const [regResult, setRegResult] = useState(null);

  // Verification state
  const [verifyFile, setVerifyFile] = useState(null);
  const [verifyPreview, setVerifyPreview] = useState(null);
  const [threshold, setThreshold] = useState(0.5);
  const [verifyResult, setVerifyResult] = useState(null);

  // Registered persons
  const [persons, setPersons] = useState([]);

  const { addToast } = useToast();

  // Load registered persons on mount
  useEffect(() => {
    loadPersons();
  }, []);

  const loadPersons = async () => {
    try {
      const data = await getRegisteredPersons();
      setPersons(data.persons || []);
    } catch (error) {
      // Silently fail on initial load
    }
  };

  // Registration handlers
  const handleRegFileSelect = useCallback((files) => {
    const fileList = Array.isArray(files) ? files : [files];
    setRegFiles(fileList);
    setRegResult(null);

    const previews = fileList.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
      });
    });
    Promise.all(previews).then(setRegPreviews);
  }, []);

  const handleRegister = async () => {
    if (!regName.trim()) {
      addToast('Please enter a name', 'warning');
      return;
    }
    if (regFiles.length === 0) {
      addToast('Please upload at least one face image', 'warning');
      return;
    }

    setLoading(true);
    try {
      const data = await registerPerson(regName.trim(), regFiles);
      setRegResult(data);
      addToast(`${regName} registered successfully!`, 'success');
      setRegName('');
      setRegFiles([]);
      setRegPreviews([]);
      loadPersons();
    } catch (error) {
      addToast(error.message || 'Failed to register person', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Verification handlers
  const handleVerifyFileSelect = useCallback((selectedFile) => {
    setVerifyFile(selectedFile);
    setVerifyResult(null);
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (e) => setVerifyPreview(e.target.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setVerifyPreview(null);
    }
  }, []);

  const handleVerify = async () => {
    if (!verifyFile) {
      addToast('Please upload an image for verification', 'warning');
      return;
    }

    setLoading(true);
    try {
      const data = await verifyPerson(verifyFile, threshold);
      setVerifyResult(data);
      if (data.identified_persons.length > 0) {
        const known = data.identified_persons.filter((p) => p.is_known);
        if (known.length > 0) {
          addToast(
            `Identified: ${known.map((p) => p.identified_as).join(', ')}`,
            'success'
          );
        } else {
          addToast('No known persons identified', 'info');
        }
      }
    } catch (error) {
      addToast(error.message || 'Failed to verify person', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePerson = async (name) => {
    try {
      await deleteRegisteredPerson(name);
      addToast(`${name} removed from registry`, 'success');
      loadPersons();
    } catch (error) {
      addToast(error.message || 'Failed to delete person', 'error');
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 flex items-center justify-center">
            <FiUserCheck className="w-5 h-5 text-emerald-500" />
          </div>
          <h1 className="page-title">Person Identification & Verification</h1>
        </div>
        <p className="page-subtitle">
          Register persons with face images and verify their identity using AI face recognition.
        </p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab('register')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'register'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
              : 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600'
          }`}
        >
          <FiUserPlus className="w-4 h-4" />
          Register Person
        </button>
        <button
          onClick={() => setActiveTab('verify')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'verify'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
              : 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600'
          }`}
        >
          <FiSearch className="w-4 h-4" />
          Verify Person
        </button>
      </div>

      {/* Registered persons bar */}
      {persons.length > 0 && (
        <div className="card p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <FiUsers className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Registered Persons ({persons.length})
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {persons.map((person) => (
              <div
                key={person.name}
                className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 rounded-lg"
              >
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                  {person.name}
                </span>
                <span className="text-xs text-primary-500">({person.embedding_count})</span>
                <button
                  onClick={() => handleDeletePerson(person.name)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <FiX className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Registration tab */}
      {activeTab === 'register' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <DragDropUpload
              onFileSelect={handleRegFileSelect}
              multiple={true}
              label="Drop face images here"
              sublabel="or click to browse (multiple files allowed)"
            />

            {/* Image previews */}
            {regPreviews.length > 0 && (
              <div className="card p-4">
                <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                  Selected Images ({regPreviews.length})
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {regPreviews.map((preview, i) => (
                    <img
                      key={i}
                      src={preview}
                      alt={`Preview ${i + 1}`}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Name input */}
            <div className="card p-6">
              <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1.5">
                Person Name
              </label>
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g., John Doe"
                className="input-field mb-4"
              />
              <button
                onClick={handleRegister}
                disabled={loading || !regName || regFiles.length === 0}
                className="btn-primary w-full"
              >
                {loading ? 'Registering...' : 'Register Person'}
              </button>
            </div>
          </div>

          <div>
            {loading && <LoadingSpinner text="Generating face embeddings..." />}

            {regResult && !loading && (
              <div className="space-y-6 animate-fade-in">
                <div className="card p-6 text-center">
                  <FiUserPlus className="w-12 h-12 mx-auto text-emerald-500 mb-4" />
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Registration Successful!
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    {regResult.message}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 dark:bg-dark-700 rounded-xl">
                      <p className="text-xs text-gray-400 mb-1">Name</p>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {regResult.name}
                      </p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-dark-700 rounded-xl">
                      <p className="text-xs text-gray-400 mb-1">Embeddings</p>
                      <p className="font-semibold text-primary-600 dark:text-primary-400">
                        {regResult.total_embeddings}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!regResult && !loading && (
              <div className="card p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center mx-auto mb-4">
                  <FiUserPlus className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                </div>
                <p className="text-gray-400 dark:text-gray-500">
                  Register a person by providing their name and face images
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Verification tab */}
      {activeTab === 'verify' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <DragDropUpload
              onFileSelect={handleVerifyFileSelect}
              preview={verifyPreview}
              label="Drop image for verification"
              sublabel="or click to browse"
            />

            {/* Threshold slider */}
            <div className="card p-6">
              <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">
                Confidence Threshold: {threshold.toFixed(2)}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full accent-primary-600"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0.0 (Lenient)</span>
                <span>1.0 (Strict)</span>
              </div>

              <button
                onClick={handleVerify}
                disabled={loading || !verifyFile}
                className="btn-primary w-full mt-4"
              >
                {loading ? 'Verifying...' : 'Verify Person'}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {loading && <LoadingSpinner text="Detecting persons and verifying faces..." />}

            {verifyResult && !loading && (
              <div className="space-y-6 animate-fade-in">
                {/* Detection stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="card p-4 text-center">
                    <FiUsers className="w-6 h-6 mx-auto text-orange-500 mb-2" />
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      {verifyResult.person_count}
                    </p>
                    <p className="text-xs text-gray-400">Person(s)</p>
                  </div>
                  <div className="card p-4 text-center">
                    <FiCamera className="w-6 h-6 mx-auto text-green-500 mb-2" />
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      {verifyResult.face_count}
                    </p>
                    <p className="text-xs text-gray-400">Face(s)</p>
                  </div>
                </div>

                {/* Original image */}
                <ResultCard title="Original Image" imageUrl={verifyResult.original_image_url} />

                {/* Detection result */}
                {verifyResult.detection_image_url && (
                  <ResultCard
                    title="Detection & Identification"
                    imageUrl={verifyResult.detection_image_url}
                    label={`${verifyResult.person_count}P / ${verifyResult.face_count}F`}
                  />
                )}

                {/* Identified persons list */}
                {verifyResult.identified_persons.length > 0 && (
                  <div className="card p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                      Identification Results
                    </h4>
                    <div className="space-y-3">
                      {verifyResult.identified_persons.map((person) => (
                        <div
                          key={person.face_id}
                          className={`p-4 rounded-xl ${
                            person.is_known
                              ? 'bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800'
                              : 'bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                  person.is_known
                                    ? 'bg-green-100 dark:bg-green-900/30'
                                    : 'bg-red-100 dark:bg-red-900/30'
                                }`}
                              >
                                <FiUserCheck
                                  className={`w-5 h-5 ${
                                    person.is_known ? 'text-green-500' : 'text-red-500'
                                  }`}
                                />
                              </div>
                              <div>
                                <p
                                  className={`font-bold ${
                                    person.is_known
                                      ? 'text-green-700 dark:text-green-300'
                                      : 'text-red-700 dark:text-red-300'
                                  }`}
                                >
                                  {person.identified_as}
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                  Face {person.face_id}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-mono font-bold text-gray-800 dark:text-gray-200">
                                {(person.confidence * 100).toFixed(1)}%
                              </p>
                              <p className="text-xs text-gray-400">confidence</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* No persons detected */}
                {verifyResult.person_count === 0 && verifyResult.face_count === 0 && (
                  <div className="card p-8 text-center">
                    <FiUsers className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                    <p className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                      No persons or faces detected
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      Try uploading a clearer image with visible people
                    </p>
                  </div>
                )}
              </div>
            )}

            {!verifyResult && !loading && (
              <div className="card p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center mx-auto mb-4">
                  <FiUserCheck className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                </div>
                <p className="text-gray-400 dark:text-gray-500">
                  Upload an image to identify and verify persons
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
