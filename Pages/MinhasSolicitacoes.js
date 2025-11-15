import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, XCircle, AlertCircle, Clock, Search, Filter } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function MinhasSolicitacoes() {
  const [filtroStatus, setFiltroStatus] = useState("todas");
  const [busca, setBusca] = useState("");

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: solicitacoes = [], isLoading } = useQuery({
    queryKey: ['minhasSolicitacoes'],
    queryFn: () => base44.entities.HoraExtra.list('-created_date'),
  });

  const minhasSolicitacoes = solicitacoes.filter(s => s.encarregado_email === user?.email);

  const solicitacoesFiltradas = minhasSolicitacoes.filter(s => {
    const matchStatus = filtroStatus === "todas" || s.status === filtroStatus;
    const matchBusca = busca === "" || 
      s.funcionario.toLowerCase().includes(busca.toLowerCase()) ||
      s.obra.toLowerCase().includes(busca.toLowerCase());
    return matchStatus && matchBusca;
  });

  const getStatusBadge = (status) => {
    const configs = {
      pendente: {
        icon: <AlertCircle className="w-4 h-4" />,
        className: "bg-yellow-100 text-yellow-800 border-yellow-200",
        label: "Pendente"
      },
      aprovada: {
        icon: <CheckCircle className="w-4 h-4" />,
        className: "bg-green-100 text-green-800 border-green-200",
        label: "Aprovada"
      },
      reprovada: {
        icon: <XCircle className="w-4 h-4" />,
        className: "bg-red-100 text-red-800 border-red-200",
        label: "Reprovada"
      }
    };
    const config = configs[status] || configs.pendente;
    return (
      <Badge className={`${config.className} border flex items-center gap-1`}>
        {config.icon}
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Minhas Solicitações</h1>
          <p className="text-slate-600 mt-2">
            Acompanhe o status de todas as suas solicitações de horas extras
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Buscar por funcionário ou obra..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-500" />
                <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas</SelectItem>
                    <SelectItem value="pendente">Pendentes</SelectItem>
                    <SelectItem value="aprovada">Aprovadas</SelectItem>
                    <SelectItem value="reprovada">Reprovadas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center text-slate-500">
                Carregando solicitações...
              </CardContent>
            </Card>
          ) : solicitacoesFiltradas.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Clock className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 text-lg">Nenhuma solicitação encontrada</p>
              </CardContent>
            </Card>
          ) : (
            solicitacoesFiltradas.map((solicitacao) => (
              <Card key={solicitacao.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{solicitacao.funcionario}</CardTitle>
                      <div className="flex flex-wrap gap-2">
                        {getStatusBadge(solicitacao.status)}
                        <Badge variant="outline" className="bg-slate-50">
                          {solicitacao.total_horas}h
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-slate-500">Obra</p>
                      <p className="font-medium text-slate-900">{solicitacao.obra}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Data</p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(solicitacao.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Horário</p>
                      <p className="font-medium text-slate-900">
                        {solicitacao.horario_inicio} às {solicitacao.horario_fim}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Solicitado em</p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(solicitacao.created_date), "dd/MM/yyyy 'às' HH:mm")}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-slate-500 mb-1">Justificativa</p>
                    <p className="text-slate-700 bg-slate-50 p-3 rounded-lg">
                      {solicitacao.justificativa}
                    </p>
                  </div>

                  {solicitacao.status !== "pendente" && (
                    <div className="border-t border-slate-200 pt-4 mt-4">
                      <div className="flex items-start gap-2">
                        {solicitacao.status === "aprovada" ? (
                          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900 mb-1">
                            {solicitacao.status === "aprovada" ? "Aprovada por" : "Reprovada por"} {solicitacao.gestor_responsavel}
                          </p>
                          {solicitacao.gestor_observacao && (
                            <p className="text-sm text-slate-600">
                              <strong>Observação:</strong> {solicitacao.gestor_observacao}
                            </p>
                          )}
                          <p className="text-xs text-slate-500 mt-1">
                            {format(new Date(solicitacao.data_resposta), "dd/MM/yyyy 'às' HH:mm")}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}