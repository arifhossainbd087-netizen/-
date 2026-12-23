import React, { useState, useMemo } from 'react';
import { PublicStudent, SiteSettings } from '../types';
import { Search, Filter, UserCheck, ShieldCheck, X, Award, BookOpen } from 'lucide-react';

interface StudentDirectoryPageProps {
  students: PublicStudent[];
  settings: SiteSettings;
}

export const StudentDirectoryPage: React.FC<StudentDirectoryPageProps> = ({
  students,
  settings
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewingStudent, setViewingStudent] = useState<PublicStudent | null>(null);

  // Filter departments list from settings
  const departments = useMemo(() => {
    const list = Array.from(new Set(students.map(s => s.classOrDepartment)));
    return list.filter(Boolean);
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        student.fullName.toLowerCase().includes(q) ||
        student.studentId.toLowerCase().includes(q);

      const matchesDept =
        selectedDept === 'all' || student.classOrDepartment === selectedDept;

      const matchesStatus =
        selectedStatus === 'all' || student.status === selectedStatus;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [students, searchQuery, selectedDept, selectedStatus]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-2 border-b border-stone-200 pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>অনুমোদিত পাবলিক ডিরেক্টরি</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
          শিক্ষার্থী ডিরেক্টরি
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
          মাদ্রাসার অনুমোদিত শিক্ষার্থীদের সাধারণ পরিচিতি। শিক্ষার্থীদের নিরাপত্তা ও গোপনীয়তা রক্ষার্থে পারিবারিক সংবেদনশীল তথ্যসমূহ সম্পূর্ণভাবে সংরক্ষিত।
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md border border-stone-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="md:col-span-6 relative">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="শিক্ষার্থীর নাম অথবা আইডি নম্বর দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent text-sm"
            />
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent text-sm bg-white"
            >
              <option value="all">সকল শ্রেণি / বিভাগ</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent text-sm bg-white"
            >
              <option value="all">সকল অবস্থা</option>
              <option value="active">অধ্যয়নরত (Active)</option>
              <option value="graduated">হিফজ সম্পন্নকারী (Graduated)</option>
              <option value="inactive">অব্যাহতিপ্রাপ্ত (Inactive)</option>
            </select>
          </div>
        </div>

        {/* Active Filter Counter */}
        <div className="flex items-center justify-between text-xs text-stone-500 pt-1 border-t border-stone-100">
          <span>
            সর্বমোট অনুমোদিত শিক্ষার্থী: <strong className="text-emerald-900">{filteredStudents.length}</strong> জন
          </span>
          {(searchQuery || selectedDept !== 'all' || selectedStatus !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDept('all');
                setSelectedStatus('all');
              }}
              className="text-emerald-700 font-semibold hover:underline cursor-pointer"
            >
              ফিল্টার রিসেট করুন
            </button>
          )}
        </div>
      </div>

      {/* Students Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 text-stone-500 space-y-3">
          <UserCheck className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="font-bold text-base text-stone-700">কোনো শিক্ষার্থী পাওয়া যায়নি</h3>
          <p className="text-xs text-stone-500">
            অনুগ্রহ করে সার্চ কোয়েরি বা ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredStudents.map((student) => (
            <div
              key={student.id}
              onClick={() => setViewingStudent(student)}
              className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border-2 border-stone-200 hover:border-emerald-600 transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:-translate-y-1"
            >
              <div>
                {/* Photo Frame Container - generous height and uncropped portrait framing */}
                <div className="h-72 sm:h-80 w-full bg-stone-100 relative flex items-center justify-center overflow-hidden border-b border-stone-100">
                  {student.photoUrl ? (
                    <>
                      {/* Subtle ambient blurred background fill so non-standard aspect ratios look cohesive */}
                      <div
                        className="absolute inset-0 bg-cover bg-center blur-md opacity-25 scale-110 pointer-events-none"
                        style={{ backgroundImage: `url(${student.photoUrl})` }}
                      />
                      <img
                        src={student.photoUrl}
                        alt={student.fullName}
                        className="relative z-10 w-full h-full object-contain object-top group-hover:scale-105 transition-transform duration-300 drop-shadow-sm p-2"
                      />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-950 to-[#043327] flex flex-col items-center justify-center text-white p-4">
                      <div className="w-20 h-20 rounded-full bg-emerald-800 border-2 border-amber-400 flex items-center justify-center text-amber-300 font-bold text-2xl shadow mb-2">
                        {student.fullName ? student.fullName.charAt(0) : 'ম'}
                      </div>
                      <span className="text-xs text-emerald-200">ছবি সংরক্ষিত নেই</span>
                    </div>
                  )}

                  {/* ID Tag */}
                  <div className="absolute top-3 left-3 z-20 bg-black/75 backdrop-blur-sm text-white text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg shadow">
                    {student.studentId}
                  </div>

                  {student.isHifzCompleted && (
                    <div className="absolute top-3 right-3 z-20 bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 font-black text-[11px] px-2.5 py-0.5 rounded-full shadow border border-amber-300 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      <span>হাফেজ</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-4 space-y-1">
                  <h4 className="font-bold text-sm sm:text-base text-emerald-950 group-hover:text-emerald-700 transition line-clamp-1">
                    {student.fullName}
                  </h4>
                  <p className="text-xs text-stone-600 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                    <span>{student.classOrDepartment}</span>
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="px-4 py-2.5 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-[11px]">
                <span className="text-stone-500">অবস্থা:</span>
                <span className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  student.status === 'active'
                    ? 'bg-emerald-100 text-emerald-800'
                    : student.status === 'graduated'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-stone-200 text-stone-700'
                }`}>
                  {student.status === 'active'
                    ? 'অধ্যয়নরত'
                    : student.status === 'graduated'
                    ? 'উত্তীর্ণ'
                    : 'অব্যাহতিপ্রাপ্ত'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Approved Student Modal (Safe View, No PII) */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-emerald-600 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">শিক্ষার্থী পাবলিক প্রোফাইল</h3>
              </div>
              <button
                onClick={() => setViewingStudent(null)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 text-center space-y-4">
              <div className="w-36 h-44 mx-auto rounded-2xl overflow-hidden border-2 border-amber-400 shadow-md bg-stone-100 relative flex items-center justify-center p-1">
                {viewingStudent.photoUrl ? (
                  <>
                    <div
                      className="absolute inset-0 bg-cover bg-center blur-sm opacity-20 scale-110 pointer-events-none"
                      style={{ backgroundImage: `url(${viewingStudent.photoUrl})` }}
                    />
                    <img
                      src={viewingStudent.photoUrl}
                      alt={viewingStudent.fullName}
                      className="relative z-10 w-full h-full object-contain object-top"
                    />
                  </>
                ) : (
                  <span className="text-3xl font-bold text-emerald-800">
                    {viewingStudent.fullName.charAt(0)}
                  </span>
                )}
              </div>

              <div>
                <h4 className="text-lg font-bold text-emerald-950">
                  {viewingStudent.fullName}
                </h4>
                <div className="inline-block mt-1 bg-amber-100 text-amber-900 font-mono text-xs font-bold px-3 py-0.5 rounded-full">
                  আইডি: {viewingStudent.studentId}
                </div>
              </div>

              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-left space-y-2 text-xs">
                <div className="flex justify-between border-b border-stone-200 pb-1.5">
                  <span className="text-stone-500">বিভাগ / শ্রেণি:</span>
                  <span className="font-bold text-emerald-950">{viewingStudent.classOrDepartment}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-1.5">
                  <span className="text-stone-500">বর্তমান অবস্থা:</span>
                  <span className={`font-semibold ${
                    viewingStudent.status === 'active'
                      ? 'text-emerald-800'
                      : viewingStudent.status === 'graduated'
                      ? 'text-amber-700'
                      : 'text-stone-600'
                  }`}>
                    {viewingStudent.status === 'active'
                      ? 'নিয়মিত অধ্যয়নরত'
                      : viewingStudent.status === 'graduated'
                      ? 'হিফজ সম্পন্নকারী (উত্তীর্ণ)'
                      : 'অব্যাহতিপ্রাপ্ত'}
                  </span>
                </div>
                {viewingStudent.isHifzCompleted && (
                  <div className="flex justify-between border-b border-stone-200 pb-1.5">
                    <span className="text-stone-500">হিফজ সমাপ্তি:</span>
                    <span className="font-bold text-amber-700">
                      {viewingStudent.hifzCompletionYear ? `${viewingStudent.hifzCompletionYear} সাল` : 'সম্পন্ন'}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-1">
                  <span className="text-stone-500">প্রতিষ্ঠান:</span>
                  <span className="font-medium text-stone-700">ছোটখাতা চৌপথি মাদ্রাসা</span>
                </div>
              </div>

              <div className="bg-emerald-50 rounded-xl p-2.5 text-[11px] text-emerald-900 text-center">
                গোপনীয়তা নীতিমালা: অভিভাবকের ফোন নম্বর, ঠিকানা ও ব্যক্তিগত তথ্য উন্মুক্ত ডিরেক্টরিতে অপ্রকাশিত।
              </div>

              <button
                onClick={() => setViewingStudent(null)}
                className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer text-sm"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
